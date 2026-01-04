import { ChevronDown, Play, Pause, SkipForward, SkipBack, Heart, Volume2, ListMusic, Loader2, Radio, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Genre, getRelatedGenres } from "@/lib/genres";
import { RadioStation } from "@/lib/radioApi";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ExpandedPlayerProps {
  genre: Genre;
  stations: RadioStation[];
  currentStationIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  volume: number;
  onPlayPause: () => void;
  onClose: () => void;
  onGenreChange: (genre: Genre) => void;
  onNextStation: () => void;
  onPreviousStation: () => void;
  onSelectStation: (index: number) => void;
  onVolumeChange: (volume: number) => void;
}

export const ExpandedPlayer = ({
  genre,
  stations,
  currentStationIndex,
  isPlaying,
  isLoading,
  volume,
  onPlayPause,
  onClose,
  onGenreChange,
  onNextStation,
  onPreviousStation,
  onSelectStation,
  onVolumeChange,
}: ExpandedPlayerProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [showStations, setShowStations] = useState(false);
  const relatedGenres = getRelatedGenres(genre.id);
  
  const currentStation = stations[currentStationIndex];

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
        <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Radio className="h-4 w-4" />
          Live Radio
        </span>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setShowStations(!showStations)}
          className={cn(showStations && "text-primary")}
          title="Show stations"
        >
          <ListMusic className="h-5 w-5" />
        </Button>
      </div>

      {showStations ? (
        /* Stations List View */
        <div className="relative z-10 flex-1 flex flex-col px-4 pb-4 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold">
              Stations ({stations.length})
            </h2>
            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            )}
          </div>
          
          <ScrollArea className="flex-1">
            <div className="space-y-1 pr-4">
              {stations.map((station, index) => (
                <button
                  key={`${station.name}-${index}`}
                  onClick={() => onSelectStation(index)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left",
                    index === currentStationIndex 
                      ? "bg-primary/20 border border-primary/30" 
                      : "hover:bg-secondary/50"
                  )}
                >
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-secondary">
                    {station.favicon ? (
                      <img 
                        src={station.favicon} 
                        alt={station.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Radio className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    {index === currentStationIndex && isPlaying && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                        <div className="flex items-center gap-0.5 h-3">
                          <span className="equalizer-bar w-0.5 bg-primary rounded-full" />
                          <span className="equalizer-bar w-0.5 bg-primary rounded-full" />
                          <span className="equalizer-bar w-0.5 bg-primary rounded-full" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "text-sm font-medium truncate",
                      index === currentStationIndex && "text-primary"
                    )}>
                      {station.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                      {station.country && (
                        <>
                          <Globe className="h-3 w-3" />
                          {station.country}
                        </>
                      )}
                      {station.bitrate > 0 && ` • ${station.bitrate}kbps`}
                    </p>
                  </div>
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
            {currentStation?.favicon ? (
              <img
                src={currentStation.favicon}
                alt={currentStation.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = genre.coverImage;
                }}
              />
            ) : (
              <img
                src={genre.coverImage}
                alt={genre.name}
                className="w-full h-full object-cover"
              />
            )}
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
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Finding stations...</span>
                </div>
              </div>
            )}
          </div>

          {/* Station Info */}
          <div className="text-center space-y-2 w-full max-w-sm">
            {currentStation ? (
              <>
                <h2 className="font-display text-2xl font-bold">
                  {currentStation.name}
                </h2>
                <p className="text-muted-foreground flex items-center justify-center gap-2">
                  <Globe className="h-4 w-4" />
                  {currentStation.country || 'Live Radio'}
                  {currentStation.bitrate > 0 && ` • ${currentStation.bitrate}kbps`}
                </p>
                <p className="text-sm text-primary">
                  {genre.name} • Station {currentStationIndex + 1} of {stations.length}
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold">
                  {genre.name}
                </h2>
                <p className="text-muted-foreground">
                  {isLoading ? "Finding radio stations..." : "Ready to play"}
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
              onClick={onPreviousStation}
              disabled={stations.length === 0}
            >
              <SkipBack className="h-6 w-6" />
            </Button>

            <Button
              onClick={onPlayPause}
              className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoading}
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
              onClick={onNextStation}
              disabled={stations.length === 0}
            >
              <SkipForward className="h-6 w-6" />
            </Button>

            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowStations(true)}
              title="View all stations"
            >
              <ListMusic className="h-6 w-6" />
            </Button>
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
      )}

      {/* Related Genres - Only show when not in stations view */}
      {!showStations && (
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
