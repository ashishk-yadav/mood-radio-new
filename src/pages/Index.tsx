import { useState, useMemo, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { GenreCard } from "@/components/GenreCard";
import { NowPlayingBar } from "@/components/NowPlayingBar";
import { ExpandedPlayer } from "@/components/ExpandedPlayer";
import { MoodSection } from "@/components/MoodSection";
import { RecentlyPlayedSection } from "@/components/RecentlyPlayedSection";
import { SuggestedSection } from "@/components/SuggestedSection";
import { RadioPlayer, RadioPlayerRef } from "@/components/RadioPlayer";
import { genres, Genre, moodCategories } from "@/lib/genres";
import { filterGenres, groupGenresByMood, getSuggestedGenres } from "@/lib/genreUtils";
import { useRecentlyPlayed } from "@/hooks/useRecentlyPlayed";
import { useRadio } from "@/hooks/useRadio";
import { Radio } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [currentGenre, setCurrentGenre] = useState<Genre | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [volume, setVolume] = useState(75);

  const radioPlayerRef = useRef<RadioPlayerRef>(null);
  const { toast } = useToast();
  const { recentlyPlayed, addToRecentlyPlayed, isLoggedIn } = useRecentlyPlayed();
  const { 
    stations,
    currentStation,
    currentStationIndex,
    isLoadingStations, 
    loadStations, 
    nextStation, 
    previousStation, 
    selectStation,
  } = useRadio();

  const handleGenreClick = async (genre: Genre) => {
    setCurrentGenre(genre);
    setIsPlaying(true);
    setIsExpanded(false);
    addToRecentlyPlayed(genre);
    
    // Load radio stations for the genre/mood
    await loadStations(genre.name);
  };

  const handlePlayPause = () => {
    if (radioPlayerRef.current) {
      if (isPlaying) {
        radioPlayerRef.current.pause();
      } else {
        radioPlayerRef.current.play();
      }
    }
    setIsPlaying(!isPlaying);
  };

  const handleClose = () => {
    if (radioPlayerRef.current) {
      radioPlayerRef.current.pause();
    }
    setCurrentGenre(null);
    setIsPlaying(false);
    setIsExpanded(false);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (radioPlayerRef.current) {
      radioPlayerRef.current.setVolume(newVolume);
    }
  };

  const handleRadioError = (error: string) => {
    toast({
      title: "Stream Error",
      description: error,
      variant: "destructive",
    });
    // Try next station on error
    if (stations.length > 1) {
      nextStation();
    }
  };

  // Update volume when player is ready
  useEffect(() => {
    if (radioPlayerRef.current && currentStation) {
      radioPlayerRef.current.setVolume(volume);
    }
  }, [currentStation, volume]);

  // Filter and group genres
  const filteredGenres = useMemo(() => filterGenres(searchQuery), [searchQuery]);
  const groupedGenres = useMemo(() => groupGenresByMood(genres), []);
  const suggestedGenres = useMemo(() => getSuggestedGenres(recentlyPlayed), [recentlyPlayed]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen pb-24">
      {/* Hidden Radio Player */}
      <RadioPlayer 
        ref={radioPlayerRef}
        station={currentStation}
        isPlaying={isPlaying}
        onError={handleRadioError}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Hero Section */}
      <section className="pt-24 pb-6 px-4">
        <div className="container">
          <div className="max-w-2xl animate-fade-in">
            <div className="flex items-center gap-2 text-primary mb-3">
              <Radio className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">
                Live Stations
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-balance">
              Music for every{" "}
              <span className="gradient-text">mood</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg">
              Tune into curated radio streams that match exactly how you're feeling right now. No algorithms, just vibes.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-4 pb-8">
        <div className="container">
          {isSearching ? (
            // Search Results - Flat View
            <div>
              <p className="text-sm text-muted-foreground mb-4">
                {filteredGenres.length} station{filteredGenres.length !== 1 ? "s" : ""} found for "{searchQuery}"
              </p>
              {filteredGenres.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
                  {filteredGenres.map((genre, index) => (
                    <div
                      key={genre.id}
                      className="animate-slide-up"
                      style={{ animationDelay: `${index * 0.03}s` }}
                    >
                      <GenreCard
                        genre={genre}
                        onClick={handleGenreClick}
                        isPlaying={currentGenre?.id === genre.id && isPlaying}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No stations found</p>
                </div>
              )}
            </div>
          ) : (
            // Categorized View
            <>
              {/* Recently Played */}
              {recentlyPlayed.length > 0 && (
                <RecentlyPlayedSection
                  genres={recentlyPlayed}
                  currentGenreId={currentGenre?.id}
                  isPlaying={isPlaying}
                  onGenreClick={handleGenreClick}
                  isLoggedIn={isLoggedIn}
                />
              )}

              {/* Suggested For You */}
              <SuggestedSection
                genres={suggestedGenres}
                currentGenreId={currentGenre?.id}
                isPlaying={isPlaying}
                onGenreClick={handleGenreClick}
              />

              {/* Mood Categories */}
              {moodCategories.map(mood => {
                const moodGenres = groupedGenres.get(mood.id) || [];
                return (
                  <MoodSection
                    key={mood.id}
                    mood={mood}
                    genres={moodGenres}
                    currentGenreId={currentGenre?.id}
                    isPlaying={isPlaying}
                    onGenreClick={handleGenreClick}
                  />
                );
              })}
            </>
          )}
        </div>
      </section>

      {/* Now Playing Bar */}
      {currentGenre && !isExpanded && (
        <NowPlayingBar
          genre={currentGenre}
          currentStation={currentStation}
          currentStationIndex={currentStationIndex}
          totalStations={stations.length}
          isPlaying={isPlaying}
          isLoading={isLoadingStations}
          volume={volume}
          onPlayPause={handlePlayPause}
          onClose={handleClose}
          onExpand={() => setIsExpanded(true)}
          onNextStation={nextStation}
          onPreviousStation={previousStation}
          onVolumeChange={handleVolumeChange}
        />
      )}

      {/* Expanded Player */}
      {currentGenre && isExpanded && (
        <ExpandedPlayer
          genre={currentGenre}
          stations={stations}
          currentStationIndex={currentStationIndex}
          isPlaying={isPlaying}
          isLoading={isLoadingStations}
          volume={volume}
          onPlayPause={handlePlayPause}
          onClose={() => setIsExpanded(false)}
          onGenreChange={handleGenreClick}
          onNextStation={nextStation}
          onPreviousStation={previousStation}
          onSelectStation={selectStation}
          onVolumeChange={handleVolumeChange}
        />
      )}
    </div>
  );
};

export default Index;
