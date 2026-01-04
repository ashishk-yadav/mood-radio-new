import { Play, Pause, SkipForward, Volume2, Heart, X, ExternalLink, Loader2, SkipBack } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Genre } from "@/lib/genres";
import { PlaylistSong } from "@/lib/playlistApi";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface NowPlayingBarProps {
  genre: Genre;
  currentSong: PlaylistSong | null;
  currentSongIndex: number;
  totalSongs: number;
  isPlaying: boolean;
  isLoadingPlaylist: boolean;
  onPlayPause: () => void;
  onClose: () => void;
  onExpand: () => void;
  onNextSong: () => void;
  onPreviousSong: () => void;
}

export const NowPlayingBar = ({
  genre,
  currentSong,
  currentSongIndex,
  totalSongs,
  isPlaying,
  isLoadingPlaylist,
  onPlayPause,
  onClose,
  onExpand,
  onNextSong,
  onPreviousSong,
}: NowPlayingBarProps) => {
  const [volume, setVolume] = useState([75]);
  const [isLiked, setIsLiked] = useState(false);

  const handleOpenYouTube = () => {
    if (currentSong?.youtubeUrl) {
      window.open(currentSong.youtubeUrl, '_blank');
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 glass-card border-t border-border/50">
      <div className="container">
        <div className="flex items-center h-20 gap-4">
          {/* Album Art & Track Info */}
          <button
            onClick={onExpand}
            className="flex items-center gap-3 flex-1 min-w-0 group"
          >
            <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={genre.coverImage}
                alt={genre.name}
                className="w-full h-full object-cover"
              />
              <div className={cn(
                "absolute inset-0 bg-gradient-to-br opacity-60",
                genre.gradient
              )} />
              {isPlaying && !isLoadingPlaylist && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex items-center gap-0.5 h-4">
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                    <span className="equalizer-bar w-1 bg-foreground rounded-full" />
                  </div>
                </div>
              )}
              {isLoadingPlaylist && (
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
                    {genre.name} • {currentSongIndex + 1}/{totalSongs}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                    {genre.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {isLoadingPlaylist ? "Generating playlist..." : "Ready to play"}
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
              className={cn(
                "hidden sm:flex",
                isLiked && "text-accent"
              )}
            >
              <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onPreviousSong}
              disabled={totalSongs === 0}
              className="hidden sm:flex"
            >
              <SkipBack className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onPlayPause}
              className="w-12 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoadingPlaylist}
            >
              {isLoadingPlaylist ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5" fill="currentColor" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" fill="currentColor" />
              )}
            </Button>

            <Button 
              variant="ghost" 
              size="icon" 
              className="hidden sm:flex"
              onClick={onNextSong}
              disabled={totalSongs === 0}
            >
              <SkipForward className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleOpenYouTube}
              disabled={!currentSong}
              className="hidden sm:flex"
              title="Open in YouTube"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>

          {/* Volume */}
          <div className="hidden md:flex items-center gap-2 w-32">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <Slider
              value={volume}
              onValueChange={setVolume}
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