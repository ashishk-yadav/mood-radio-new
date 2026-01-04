import { useEffect, useState, useCallback, useRef, useImperativeHandle, forwardRef } from "react";
import { PlaylistSong } from "@/lib/playlistApi";
import { cn } from "@/lib/utils";
import { Loader2, Volume2 } from "lucide-react";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YouTubePlayerProps {
  song: PlaylistSong | null;
  isPlaying: boolean;
  onEnded?: () => void;
  className?: string;
}

export interface YouTubePlayerRef {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
}

// Extract video ID from various YouTube URL formats
const extractVideoId = (url: string): string | null => {
  if (!url) return null;
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

export const YouTubePlayer = forwardRef<YouTubePlayerRef, YouTubePlayerProps>(
  ({ song, isPlaying, onEnded, className }, ref) => {
    const [isLoading, setIsLoading] = useState(true);
    const [isReady, setIsReady] = useState(false);
    const playerRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const currentSongRef = useRef<string | null>(null);

    // Load YouTube IFrame API
    useEffect(() => {
      if (window.YT && window.YT.Player) {
        return;
      }

      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }, []);

    // Initialize player when song changes
    useEffect(() => {
      if (!song) return;

      const videoId = extractVideoId(song.youtubeUrl || "");
      const songKey = `${song.title}-${song.artist}`;

      // Skip if same song
      if (currentSongRef.current === songKey && playerRef.current) {
        return;
      }

      currentSongRef.current = songKey;
      setIsLoading(true);
      setIsReady(false);

      const initPlayer = () => {
        // Destroy existing player
        if (playerRef.current) {
          try {
            playerRef.current.destroy();
          } catch (e) {
            console.log("Error destroying player:", e);
          }
        }

        // Create new player
        playerRef.current = new window.YT.Player("youtube-player-container", {
          height: "1",
          width: "1",
          videoId: videoId || undefined,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            enablejsapi: 1,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              setIsLoading(false);
              setIsReady(true);
              event.target.unMute();
              event.target.setVolume(100);
              if (isPlaying) {
                event.target.playVideo();
              }
            },
            onStateChange: (event: any) => {
              // Video ended
              if (event.data === window.YT.PlayerState.ENDED && onEnded) {
                onEnded();
              }
            },
            onError: (event: any) => {
              console.log("YouTube player error:", event.data);
              setIsLoading(false);
              // If no video ID, try search-based approach
              if (!videoId && song) {
                const searchQuery = encodeURIComponent(`${song.title} ${song.artist}`);
                playerRef.current?.loadVideoByUrl?.({
                  mediaContentUrl: `https://www.youtube.com/v?q=${searchQuery}`,
                });
              }
            },
          },
        });
      };

      // Wait for API to be ready
      if (window.YT && window.YT.Player) {
        initPlayer();
      } else {
        window.onYouTubeIframeAPIReady = initPlayer;
      }

      return () => {
        // Cleanup on unmount
      };
    }, [song?.title, song?.artist, song?.youtubeUrl, onEnded]);

    // Handle play/pause state changes
    useEffect(() => {
      if (!playerRef.current || !isReady) return;

      try {
        if (isPlaying) {
          playerRef.current.playVideo();
          playerRef.current.unMute();
        } else {
          playerRef.current.pauseVideo();
        }
      } catch (e) {
        console.log("Error controlling playback:", e);
      }
    }, [isPlaying, isReady]);

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      playVideo: () => {
        if (playerRef.current && isReady) {
          playerRef.current.playVideo();
          playerRef.current.unMute();
        }
      },
      pauseVideo: () => {
        if (playerRef.current && isReady) {
          playerRef.current.pauseVideo();
        }
      },
      unMute: () => {
        if (playerRef.current && isReady) {
          playerRef.current.unMute();
          playerRef.current.setVolume(100);
        }
      },
      setVolume: (volume: number) => {
        if (playerRef.current && isReady) {
          playerRef.current.setVolume(volume);
        }
      },
    }));

    if (!song) {
      return null;
    }

    return (
      <div className={cn("relative", className)}>
        {/* Hidden YouTube player - uses opacity and minimal size instead of display:none */}
        <div
          ref={containerRef}
          style={{
            position: "absolute",
            opacity: 0,
            width: "1px",
            height: "1px",
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <div id="youtube-player-container" />
        </div>

        {/* Audio visualization indicator */}
        <div className="flex items-center justify-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Loading audio...</span>
            </>
          ) : (
            <>
              <Volume2 className="h-5 w-5 text-primary" />
              <span className="text-sm text-foreground">Now playing audio</span>
              {isPlaying && (
                <div className="flex items-center gap-0.5 h-4 ml-2">
                  <span className="equalizer-bar w-1 bg-primary rounded-full" style={{ animationDelay: "0s" }} />
                  <span className="equalizer-bar w-1 bg-primary rounded-full" style={{ animationDelay: "0.1s" }} />
                  <span className="equalizer-bar w-1 bg-primary rounded-full" style={{ animationDelay: "0.2s" }} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }
);

YouTubePlayer.displayName = "YouTubePlayer";
