import { useEffect, useRef, useImperativeHandle, forwardRef, useState, useCallback } from "react";
import { Song } from "@/lib/musicApi";

export interface AudioPlayerRef {
  play: () => void;
  pause: () => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
}

interface AudioPlayerProps {
  song: Song | null;
  isPlaying: boolean;
  onEnded?: () => void;
  onError?: (error: string) => void;
  onPlay?: () => void;
  onPause?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

export const AudioPlayer = forwardRef<AudioPlayerRef, AudioPlayerProps>(
  ({ song, isPlaying, onEnded, onError, onPlay, onPause, onTimeUpdate }, ref) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [currentUrl, setCurrentUrl] = useState<string | null>(null);
    const preloadedBlobUrl = useRef<string | null>(null);
    const preloadedForUrl = useRef<string | null>(null);
    const nextSongUrl = useRef<string | null>(null);

    useImperativeHandle(ref, () => ({
      play: () => {
        audioRef.current?.play().catch((err) => {
          console.error("Play failed:", err);
          onError?.("Failed to play");
        });
      },
      pause: () => {
        audioRef.current?.pause();
      },
      setVolume: (volume: number) => {
        if (audioRef.current) {
          audioRef.current.volume = Math.max(0, Math.min(1, volume / 100));
        }
      },
      getCurrentTime: () => audioRef.current?.currentTime ?? 0,
      getDuration: () => audioRef.current?.duration ?? 0,
    }));

    // Preload next song as blob to save mobile data
    const preloadNext = useCallback((url: string) => {
      if (preloadedForUrl.current === url) return; // Already preloading this one
      preloadedForUrl.current = url;

      // Revoke old blob
      if (preloadedBlobUrl.current) {
        URL.revokeObjectURL(preloadedBlobUrl.current);
        preloadedBlobUrl.current = null;
      }

      fetch(url)
        .then((res) => res.blob())
        .then((blob) => {
          // Only store if still relevant
          if (preloadedForUrl.current === url) {
            preloadedBlobUrl.current = URL.createObjectURL(blob);
            nextSongUrl.current = url;
          }
        })
        .catch(() => {
          // Preload failure is non-critical
          preloadedForUrl.current = null;
        });
    }, []);

    // Handle song changes
    useEffect(() => {
      if (!song?.streamUrl) {
        setIsReady(false);
        setCurrentUrl(null);
        return;
      }

      if (song.streamUrl !== currentUrl) {
        setIsReady(false);

        // Check if we have a preloaded blob for this song
        let srcUrl = song.streamUrl;
        if (nextSongUrl.current === song.streamUrl && preloadedBlobUrl.current) {
          srcUrl = preloadedBlobUrl.current;
          // Reset preload refs since we consumed it
          nextSongUrl.current = null;
          preloadedBlobUrl.current = null;
          preloadedForUrl.current = null;
        }

        setCurrentUrl(song.streamUrl);
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = srcUrl;
          audioRef.current.load();
        }
      }
    }, [song?.streamUrl, currentUrl]);

    // Handle play/pause
    useEffect(() => {
      if (!audioRef.current || !isReady) return;
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error("Playback failed:", err);
          onError?.("Playback failed");
        });
      } else {
        audioRef.current.pause();
      }
    }, [isPlaying, isReady, onError]);

    const handleCanPlay = useCallback(() => {
      setIsReady(true);
      if (isPlaying && audioRef.current) {
        audioRef.current.play().catch(console.error);
      }
    }, [isPlaying]);

    const handleTimeUpdate = useCallback(() => {
      if (audioRef.current) {
        onTimeUpdate?.(audioRef.current.currentTime, audioRef.current.duration || 0);
      }
    }, [onTimeUpdate]);

    const handleEnded = useCallback(() => {
      onEnded?.();
    }, [onEnded]);

    const handleError = useCallback(() => {
      setIsReady(false);
      onError?.("Stream error. Trying next song...");
    }, [onError]);

    // Cleanup blob URLs on unmount
    useEffect(() => {
      return () => {
        if (preloadedBlobUrl.current) {
          URL.revokeObjectURL(preloadedBlobUrl.current);
        }
      };
    }, []);

    // Expose preloadNext for external use
    useEffect(() => {
      // Store on the ref for parent access (via the exposed method pattern isn't needed
      // since parent manages next song info)
    }, [preloadNext]);

    return (
      <audio
        ref={audioRef}
        onCanPlay={handleCanPlay}
        onError={handleError}
        onPlay={onPlay}
        onPause={onPause}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="auto"
        style={{ display: "none" }}
      />
    );
  }
);

AudioPlayer.displayName = "AudioPlayer";
