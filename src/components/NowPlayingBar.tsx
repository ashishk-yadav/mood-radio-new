import { Play, Pause, Volume2, Heart, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Genre } from "@/lib/genres";
import { Song } from "@/lib/musicApi";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface NowPlayingBarProps {
  genre: Genre;
  currentSong: Song | null;
  moodName: string;
  isPlaying: boolean;
  isLoading: boolean;
  volume: number;
  progress: number;
  isAdPlaying: boolean;
  adTimeRemaining: number;
  onPlayPause: () => void;
  onClose: () => void;
  onExpand: () => void;
  onVolumeChange: (volume: number) => void;
}

export const NowPlayingBar = ({
  genre,
  currentSong,
  moodName,
  isPlaying,
  isLoading,
  volume,
  progress,
  isAdPlaying,
  adTimeRemaining,
  onPlayPause,
  onClose,
  onExpand,
  onVolumeChange,
}: NowPlayingBarProps) => {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 glass-card border-t border-border/50 pb-[env(safe-area-inset-bottom)]">
      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="container">
        <div className="flex items-center h-20 gap-4">
          {/* Album Art & Track Info */}
          <button
            onClick={onExpand}
            className="flex items-center gap-3 flex-1 min-w-0 group"
          >
            <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
              {currentSong?.coverImageUrl ? (
                <img
                  src={currentSong.coverImageUrl}
                  alt={currentSong.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <img
                  src={genre.coverImage}
                  alt={genre.name}
                  className="w-full h-full object-cover"
                />
              )}
              <div className={cn("absolute inset-0 bg-gradient-to-br opacity-60", genre.gradient)} />
              {isPlaying && !isLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex items-center gap-0.5 h-4">
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                  </div>
                </div>
              )}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              {currentSong ? (
                <>
                  <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                    {currentSong.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {currentSong.artist}
                  </p>
                  <p className="text-xs text-primary/80 truncate mt-0.5">
                    {moodName}
                    {isAdPlaying && (
                      <span className="ml-2 px-1.5 py-0.5 bg-accent/20 text-accent rounded text-[10px] font-semibold">
                        AD {adTimeRemaining}s
                      </span>
                    )}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                    {genre.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {isLoading ? "Loading songs..." : "Ready to play"}
                  </p>
                </>
              )}
            </div>
          </button>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsLiked(!isLiked)}
              className={cn("hidden sm:flex", isLiked && "text-accent")}
            >
              <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onPlayPause}
              className="w-12 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5" fill="currentColor" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" fill="currentColor" />
              )}
            </Button>
          </div>

          {/* Volume */}
          <div className="hidden md:flex items-center gap-2 w-32">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <Slider
              value={[volume]}
              onValueChange={(val) => onVolumeChange(val[0])}
              max={100}
              step={1}
              className="w-full"
            />
          </div>

          {/* Close */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
