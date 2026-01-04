import { useEffect, useRef, useState } from "react";
import { PlaylistSong } from "@/lib/playlistApi";
import { cn } from "@/lib/utils";
import { Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface YouTubePlayerProps {
  song: PlaylistSong | null;
  isPlaying: boolean;
  onEnded?: () => void;
  className?: string;
}

export const YouTubePlayer = ({ song, isPlaying, onEnded, className }: YouTubePlayerProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Create YouTube search embed URL
  const getYouTubeEmbedUrl = (song: PlaylistSong) => {
    const searchQuery = encodeURIComponent(`${song.title} ${song.artist} official audio`);
    // Use YouTube's embed search playlist feature
    return `https://www.youtube.com/embed?listType=search&list=${searchQuery}&autoplay=1`;
  };

  useEffect(() => {
    if (song) {
      setIsLoading(true);
    }
  }, [song?.title, song?.artist]);

  if (!song) {
    return (
      <div className={cn("flex items-center justify-center bg-muted/30 rounded-lg", className)}>
        <p className="text-muted-foreground text-sm">Select a song to play</p>
      </div>
    );
  }

  return (
    <div className={cn("relative rounded-lg overflow-hidden bg-black", className)}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Loading player...</span>
          </div>
        </div>
      )}
      
      <iframe
        ref={iframeRef}
        src={getYouTubeEmbedUrl(song)}
        className="w-full aspect-video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={() => setIsLoading(false)}
      />
      
      <div className="absolute bottom-2 right-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.open(song.youtubeUrl, '_blank')}
          className="gap-1 text-xs"
        >
          <ExternalLink className="h-3 w-3" />
          Open in YouTube
        </Button>
      </div>
    </div>
  );
};