import { useEffect, useState, useCallback } from "react";
import { PlaylistSong } from "@/lib/playlistApi";
import { cn } from "@/lib/utils";
import { Loader2, Volume2 } from "lucide-react";

interface YouTubePlayerProps {
  song: PlaylistSong | null;
  isPlaying: boolean;
  onEnded?: () => void;
  className?: string;
}

export const YouTubePlayer = ({ song, isPlaying, onEnded, className }: YouTubePlayerProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [embedUrl, setEmbedUrl] = useState<string>("");

  // Create YouTube embed URL for audio-only playback
  const getYouTubeEmbedUrl = useCallback((song: PlaylistSong, autoplay: boolean) => {
    // Use search-based embed to find and play the song
    const searchQuery = encodeURIComponent(`${song.title} ${song.artist} audio`);
    return `https://www.youtube.com/embed?listType=search&list=${searchQuery}&autoplay=${autoplay ? 1 : 0}`;
  }, []);

  useEffect(() => {
    if (song) {
      setIsLoading(true);
      setEmbedUrl(getYouTubeEmbedUrl(song, isPlaying));
    }
  }, [song?.title, song?.artist, getYouTubeEmbedUrl, song, isPlaying]);

  if (!song) {
    return null;
  }

  return (
    <div className={cn("relative", className)}>
      {/* Hidden YouTube iframe for audio playback */}
      <div className="sr-only" aria-hidden="true">
        <iframe
          src={embedUrl}
          className="w-1 h-1"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          onLoad={() => setIsLoading(false)}
          title={`${song.title} - ${song.artist}`}
        />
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
};