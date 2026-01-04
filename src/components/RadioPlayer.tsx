import { useEffect, useRef, useImperativeHandle, forwardRef, useState, useCallback } from "react";
import { RadioStation } from "@/lib/radioApi";

export interface RadioPlayerRef {
  play: () => void;
  pause: () => void;
  setVolume: (volume: number) => void;
  isReady: boolean;
}

interface RadioPlayerProps {
  station: RadioStation | null;
  isPlaying: boolean;
  onError?: (error: string) => void;
  onPlay?: () => void;
  onPause?: () => void;
}

export const RadioPlayer = forwardRef<RadioPlayerRef, RadioPlayerProps>(
  ({ station, isPlaying, onError, onPlay, onPause }, ref) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [currentUrl, setCurrentUrl] = useState<string | null>(null);

    // Expose controls via ref
    useImperativeHandle(ref, () => ({
      play: () => {
        if (audioRef.current) {
          audioRef.current.play().catch((err) => {
            console.error('Failed to play:', err);
            onError?.('Failed to play stream');
          });
        }
      },
      pause: () => {
        if (audioRef.current) {
          audioRef.current.pause();
        }
      },
      setVolume: (volume: number) => {
        if (audioRef.current) {
          audioRef.current.volume = Math.max(0, Math.min(1, volume / 100));
        }
      },
      isReady,
    }));

    // Handle station changes
    useEffect(() => {
      if (!station?.streamUrl) {
        setIsReady(false);
        setCurrentUrl(null);
        return;
      }

      if (station.streamUrl !== currentUrl) {
        setCurrentUrl(station.streamUrl);
        setIsReady(false);

        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = station.streamUrl;
          audioRef.current.load();
        }
      }
    }, [station?.streamUrl, currentUrl]);

    // Handle play/pause state
    useEffect(() => {
      if (!audioRef.current || !isReady) return;

      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error('Playback failed:', err);
          onError?.('Playback failed. The stream might be unavailable.');
        });
      } else {
        audioRef.current.pause();
      }
    }, [isPlaying, isReady, onError]);

    const handleCanPlay = useCallback(() => {
      console.log('Radio stream ready to play');
      setIsReady(true);
      
      if (isPlaying && audioRef.current) {
        audioRef.current.volume = 1;
        audioRef.current.play().catch((err) => {
          console.error('Auto-play failed:', err);
        });
      }
    }, [isPlaying]);

    const handleError = useCallback(() => {
      console.error('Audio stream error');
      setIsReady(false);
      onError?.('Stream error. Trying next station might help.');
    }, [onError]);

    const handlePlay = useCallback(() => {
      onPlay?.();
    }, [onPlay]);

    const handlePause = useCallback(() => {
      onPause?.();
    }, [onPause]);

    return (
      <audio
        ref={audioRef}
        onCanPlay={handleCanPlay}
        onError={handleError}
        onPlay={handlePlay}
        onPause={handlePause}
        preload="none"
        crossOrigin="anonymous"
        style={{ display: 'none' }}
      />
    );
  }
);

RadioPlayer.displayName = 'RadioPlayer';
