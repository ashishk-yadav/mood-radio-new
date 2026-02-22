import { ChevronDown, Play, Pause, Heart, Volume2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Genre, getRelatedGenres } from "@/lib/genres";
import { Song } from "@/lib/musicApi";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ExpandedPlayerProps {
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
  onGenreChange: (genre: Genre) => void;
  onVolumeChange: (volume: number) => void;
}

export const ExpandedPlayer = ({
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
  onGenreChange,
  onVolumeChange,
}: ExpandedPlayerProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const relatedGenres = getRelatedGenres(genre.id);

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col overflow-hidden">
      {/* Background gradient */}
      <div className={cn("absolute inset-0 bg-gradient-to-b opacity-30", genre.gradient)} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-4 pt-[calc(1rem+env(safe-area-inset-top))]">
        <Button variant="ghost" size="icon" onClick={onClose} className="min-w-[44px] min-h-[44px]">
          <ChevronDown className="h-6 w-6" />
        </Button>
        <span className="text-sm font-medium text-muted-foreground">
          {moodName}
        </span>
        <div className="w-[44px]" /> {/* Spacer for centering */}
      </div>

      {/* Now Playing View */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-8 gap-6 overflow-y-auto">
        {/* Album Art */}
        <div className="relative w-full max-w-sm aspect-square rounded-2xl overflow-hidden shadow-2xl">
          {currentSong?.coverImageUrl ? (
            <img
              src={currentSong.coverImageUrl}
              alt={currentSong.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = genre.coverImage;
              }}
            />
          ) : (
            <img src={genre.coverImage} alt={genre.name} className="w-full h-full object-cover" />
          )}
          <div className={cn("absolute inset-0 bg-gradient-to-br opacity-40", genre.gradient)} />
          {isPlaying && !isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-center gap-1.5 h-12">
                <span className="equalizer-bar w-2 bg-foreground/80 rounded-full" style={{ animationDelay: "0s" }} />
                <span className="equalizer-bar w-2 bg-foreground/80 rounded-full" style={{ animationDelay: "0.1s" }} />
                <span className="equalizer-bar w-2 bg-foreground/80 rounded-full" style={{ animationDelay: "0.2s" }} />
                <span className="equalizer-bar w-2 bg-foreground/80 rounded-full" style={{ animationDelay: "0.15s" }} />
                <span className="equalizer-bar w-2 bg-foreground/80 rounded-full" style={{ animationDelay: "0.25s" }} />
              </div>
            </div>
          )}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Loading songs...</span>
              </div>
            </div>
          )}

          {/* Ad overlay */}
          {isAdPlaying && (
            <div className="absolute top-3 right-3 px-3 py-1.5 bg-accent/90 text-accent-foreground rounded-full text-xs font-bold">
              AD {adTimeRemaining}s
            </div>
          )}
        </div>

        {/* Song Info */}
        <div className="text-center space-y-2 w-full max-w-sm">
          {currentSong ? (
            <>
              <h2 className="font-display text-2xl font-bold">{currentSong.title}</h2>
              <p className="text-muted-foreground">{currentSong.artist}</p>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold">{genre.name}</h2>
              <p className="text-muted-foreground">
                {isLoading ? "Loading songs..." : "Ready to play"}
              </p>
            </>
          )}
        </div>

        {/* Progress bar (visual only) */}
        <div className="w-full max-w-sm h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* Controls */}
        <div className="flex items-center gap-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsLiked(!isLiked)}
            className={cn("min-w-[44px] min-h-[44px]", isLiked && "text-accent")}
          >
            <Heart className={cn("h-6 w-6", isLiked && "fill-current")} />
          </Button>

          <Button
            onClick={onPlayPause}
            className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground min-w-[64px] min-h-[64px]"
            disabled={isLoading}
          >
            {isPlaying ? (
              <Pause className="h-7 w-7" fill="currentColor" />
            ) : (
              <Play className="h-7 w-7 ml-1" fill="currentColor" />
            )}
          </Button>

          <div className="w-[44px]" /> {/* Balance spacer */}
        </div>

        {/* Volume */}
        <div className="flex items-center gap-3 w-full max-w-xs">
          <Volume2 className="h-5 w-5 text-muted-foreground" />
          <Slider
            value={[volume]}
            onValueChange={(val) => onVolumeChange(val[0])}
            max={100}
            step={1}
            className="flex-1"
          />
        </div>
      </div>

      {/* Similar Vibes */}
      <div className="relative z-10 px-6 pb-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <h3 className="font-display font-semibold mb-3">Similar Vibes</h3>
        <div className="grid grid-cols-3 gap-3">
          {relatedGenres.map((related) => (
            <button
              key={related.id}
              onClick={() => onGenreChange(related)}
              className="relative aspect-square rounded-xl overflow-hidden group touch-manipulation min-h-[44px]"
            >
              <img
                src={related.coverImage}
                alt={related.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className={cn("absolute inset-0 bg-gradient-to-t opacity-70", related.gradient)} />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              <div className="absolute bottom-2 left-2 right-2">
                <p className="text-xs font-medium truncate">{related.name}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
