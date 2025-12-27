import { ChevronDown, Play, Pause, SkipForward, SkipBack, Heart, Share2, Volume2, ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Genre, NowPlaying, getRelatedGenres } from "@/lib/genres";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ExpandedPlayerProps {
  genre: Genre;
  nowPlaying: NowPlaying;
  isPlaying: boolean;
  onPlayPause: () => void;
  onClose: () => void;
  onGenreChange: (genre: Genre) => void;
}

export const ExpandedPlayer = ({
  genre,
  nowPlaying,
  isPlaying,
  onPlayPause,
  onClose,
  onGenreChange,
}: ExpandedPlayerProps) => {
  const [volume, setVolume] = useState([75]);
  const [isLiked, setIsLiked] = useState(false);
  const relatedGenres = getRelatedGenres(genre.id);

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col overflow-y-auto">
      {/* Background gradient */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-b opacity-30",
        genre.gradient
      )} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <ChevronDown className="h-6 w-6" />
        </Button>
        <span className="text-sm font-medium text-muted-foreground">
          Now Playing
        </span>
        <Button variant="ghost" size="icon">
          <ListMusic className="h-5 w-5" />
        </Button>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-8 gap-8">
        {/* Album Art */}
        <div className="relative w-full max-w-sm aspect-square rounded-2xl overflow-hidden shadow-2xl">
          <img
            src={genre.coverImage}
            alt={genre.name}
            className="w-full h-full object-cover"
          />
          <div className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-40",
            genre.gradient
          )} />
          {isPlaying && (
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
        </div>

        {/* Track Info */}
        <div className="text-center space-y-2 w-full max-w-sm">
          <h2 className="font-display text-2xl font-bold">
            {nowPlaying.currentTrack.title}
          </h2>
          <p className="text-muted-foreground">
            {nowPlaying.currentTrack.artist}
          </p>
          <p className="text-sm text-primary">
            {genre.name}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsLiked(!isLiked)}
            className={cn(isLiked && "text-accent")}
          >
            <Heart className={cn("h-6 w-6", isLiked && "fill-current")} />
          </Button>

          <Button variant="ghost" size="icon">
            <SkipBack className="h-6 w-6" />
          </Button>

          <Button
            onClick={onPlayPause}
            className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isPlaying ? (
              <Pause className="h-7 w-7" fill="currentColor" />
            ) : (
              <Play className="h-7 w-7 ml-1" fill="currentColor" />
            )}
          </Button>

          <Button variant="ghost" size="icon">
            <SkipForward className="h-6 w-6" />
          </Button>

          <Button variant="ghost" size="icon">
            <Share2 className="h-6 w-6" />
          </Button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-3 w-full max-w-xs">
          <Volume2 className="h-5 w-5 text-muted-foreground" />
          <Slider
            value={volume}
            onValueChange={setVolume}
            max={100}
            step={1}
            className="flex-1"
          />
        </div>
      </div>

      {/* Upcoming Tracks */}
      <div className="relative z-10 px-6 pb-6">
        <h3 className="font-display font-semibold mb-3">Up Next</h3>
        <div className="space-y-2">
          {nowPlaying.upcomingTracks.map((track, index) => (
            <div
              key={track.id}
              className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <img
                src={track.albumArt}
                alt={track.title}
                className="w-10 h-10 rounded object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{track.title}</p>
                <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
              </div>
              <span className="text-xs text-muted-foreground">{track.duration}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Related Genres */}
      <div className="relative z-10 px-6 pb-8">
        <h3 className="font-display font-semibold mb-3">Similar Vibes</h3>
        <div className="grid grid-cols-3 gap-3">
          {relatedGenres.map((related) => (
            <button
              key={related.id}
              onClick={() => onGenreChange(related)}
              className="relative aspect-square rounded-xl overflow-hidden group"
            >
              <img
                src={related.coverImage}
                alt={related.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className={cn(
                "absolute inset-0 bg-gradient-to-t opacity-70",
                related.gradient
              )} />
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
