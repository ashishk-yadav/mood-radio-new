import { ChevronDown, Play, Pause, SkipForward, SkipBack, Heart, Share2, Volume2, ListMusic, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Genre, getRelatedGenres } from "@/lib/genres";
import { PlaylistSong } from "@/lib/playlistApi";
import { YouTubePlayer, YouTubePlayerRef } from "@/components/YouTubePlayer";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";

interface ExpandedPlayerProps {
  genre: Genre;
  playlist: PlaylistSong[];
  currentSongIndex: number;
  isPlaying: boolean;
  isLoadingPlaylist: boolean;
  onPlayPause: () => void;
  onClose: () => void;
  onGenreChange: (genre: Genre) => void;
  onNextSong: () => void;
  onPreviousSong: () => void;
  onSelectSong: (index: number) => void;
}

export const ExpandedPlayer = ({
  genre,
  playlist,
  currentSongIndex,
  isPlaying,
  isLoadingPlaylist,
  onPlayPause,
  onClose,
  onGenreChange,
  onNextSong,
  onPreviousSong,
  onSelectSong,
}: ExpandedPlayerProps) => {
  const [volume, setVolume] = useState([75]);
  const [isLiked, setIsLiked] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const relatedGenres = getRelatedGenres(genre.id);
  const playerRef = useRef<YouTubePlayerRef>(null);
  
  const currentSong = playlist[currentSongIndex];

  // Sync volume with YouTube player
  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.setVolume(volume[0]);
    }
  }, [volume]);

  // Handle play/pause with ref control
  const handlePlayPause = () => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
        playerRef.current.unMute();
      }
    }
    onPlayPause();
  };

  const handleOpenYouTube = () => {
    if (currentSong?.youtubeUrl) {
      window.open(currentSong.youtubeUrl, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col overflow-hidden">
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
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setShowPlaylist(!showPlaylist)}
          className={cn(showPlaylist && "text-primary")}
          title="Show playlist"
        >
          <ListMusic className="h-5 w-5" />
        </Button>
      </div>

      {showPlaylist ? (
        /* Playlist View */
        <div className="relative z-10 flex-1 flex flex-col px-4 pb-4 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold">
              Playlist ({playlist.length} songs)
            </h2>
            {isLoadingPlaylist && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            )}
          </div>
          
          <ScrollArea className="flex-1">
            <div className="space-y-1 pr-4">
              {playlist.map((song, index) => (
                <button
                  key={`${song.title}-${index}`}
                  onClick={() => onSelectSong(index)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left",
                    index === currentSongIndex 
                      ? "bg-primary/20 border border-primary/30" 
                      : "hover:bg-secondary/50"
                  )}
                >
                  <span className={cn(
                    "w-8 text-center text-sm",
                    index === currentSongIndex ? "text-primary font-bold" : "text-muted-foreground"
                  )}>
                    {index === currentSongIndex && isPlaying ? (
                      <div className="flex items-center justify-center gap-0.5 h-4">
                        <span className="equalizer-bar w-0.5 bg-primary rounded-full" />
                        <span className="equalizer-bar w-0.5 bg-primary rounded-full" />
                        <span className="equalizer-bar w-0.5 bg-primary rounded-full" />
                      </div>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "text-sm font-medium truncate",
                      index === currentSongIndex && "text-primary"
                    )}>
                      {song.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {song.artist}
                    </p>
                  </div>
                  <a
                    href={song.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 hover:text-primary transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      ) : (
        /* Now Playing View */
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-8 gap-6 overflow-y-auto">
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
            {isLoadingPlaylist && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Generating playlist...</span>
                </div>
              </div>
            )}
          </div>

          {/* Hidden YouTube Player for Audio */}
          {currentSong && (
            <YouTubePlayer 
              ref={playerRef}
              song={currentSong} 
              isPlaying={isPlaying}
              onEnded={onNextSong}
              className="w-full max-w-sm"
            />
          )}

          {/* Track Info */}
          <div className="text-center space-y-2 w-full max-w-sm">
            {currentSong ? (
              <>
                <h2 className="font-display text-2xl font-bold">
                  {currentSong.title}
                </h2>
                <p className="text-muted-foreground">
                  {currentSong.artist}
                </p>
                <p className="text-sm text-primary">
                  {genre.name} • Song {currentSongIndex + 1} of {playlist.length}
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold">
                  {genre.name}
                </h2>
                <p className="text-muted-foreground">
                  {isLoadingPlaylist ? "Generating your playlist..." : "Ready to play"}
                </p>
              </>
            )}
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

            <Button 
              variant="ghost" 
              size="icon"
              onClick={onPreviousSong}
              disabled={playlist.length === 0}
            >
              <SkipBack className="h-6 w-6" />
            </Button>

            <Button
              onClick={handlePlayPause}
              className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoadingPlaylist}
            >
              {isPlaying ? (
                <Pause className="h-7 w-7" fill="currentColor" />
              ) : (
                <Play className="h-7 w-7 ml-1" fill="currentColor" />
              )}
            </Button>

            <Button 
              variant="ghost" 
              size="icon"
              onClick={onNextSong}
              disabled={playlist.length === 0}
            >
              <SkipForward className="h-6 w-6" />
            </Button>

            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleOpenYouTube}
              disabled={!currentSong}
              title="Open in YouTube"
            >
              <ExternalLink className="h-6 w-6" />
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
      )}

      {/* Related Genres - Only show when not in playlist view */}
      {!showPlaylist && (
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
      )}
    </div>
  );
};