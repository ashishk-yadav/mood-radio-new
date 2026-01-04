import { useEffect, useState, useCallback } from "react";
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

// Extract video ID from various YouTube URL formats
const extractVideoId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/results\?search_query=([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      // If it's a search URL, we'll use the search query for embedding
      if (url.includes('search_query')) {
        return null; // Will trigger search-based embed
      }
      return match[1];
    }
  }
  return null;
};

export const YouTubePlayer = ({ song, isPlaying, onEnded, className }: YouTubePlayerProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [embedUrl, setEmbedUrl] = useState<string>("");

  // Create YouTube embed URL - uses search playlist for finding the song
  const getYouTubeEmbedUrl = useCallback((song: PlaylistSong) => {
    const videoId = extractVideoId(song.youtubeUrl);
    
    if (videoId) {
      // Direct video embed if we have an ID
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    }
    
    // Use search-based embed to find and play the song
    const searchQuery = encodeURIComponent(`${song.title} ${song.artist}`);
    return `https://www.youtube.com/embed?listType=search&list=${searchQuery}&autoplay=1`;
  }, []);

  useEffect(() => {
    if (song) {
      setIsLoading(true);
      setEmbedUrl(getYouTubeEmbedUrl(song));
    }
  }, [song?.title, song?.artist, getYouTubeEmbedUrl, song]);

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
        src={embedUrl}
        className="w-full aspect-video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={() => setIsLoading(false)}
        title={`${song.title} - ${song.artist}`}
      />
      
      <div className="absolute bottom-2 right-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.open(song.youtubeUrl, '_blank')}
          className="gap-1 text-xs opacity-70 hover:opacity-100"
        >
          <ExternalLink className="h-3 w-3" />
          YouTube
        </Button>
      </div>
    </div>
  );
};