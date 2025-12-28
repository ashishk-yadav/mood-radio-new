import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { GenreCard } from "@/components/GenreCard";
import { NowPlayingBar } from "@/components/NowPlayingBar";
import { ExpandedPlayer } from "@/components/ExpandedPlayer";
import { SearchBar } from "@/components/SearchBar";
import { MoodSection } from "@/components/MoodSection";
import { RecentlyPlayedSection } from "@/components/RecentlyPlayedSection";
import { SuggestedSection } from "@/components/SuggestedSection";
import { genres, Genre, getMockNowPlaying, NowPlaying, moodCategories } from "@/lib/genres";
import { filterGenres, groupGenresByMood, getSuggestedGenres } from "@/lib/genreUtils";
import { useRecentlyPlayed } from "@/hooks/useRecentlyPlayed";
import { Radio } from "lucide-react";

const Index = () => {
  const [currentGenre, setCurrentGenre] = useState<Genre | null>(null);
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { recentlyPlayed, addToRecentlyPlayed, isLoggedIn } = useRecentlyPlayed();

  const handleGenreClick = (genre: Genre) => {
    setCurrentGenre(genre);
    setNowPlaying(getMockNowPlaying(genre.id));
    setIsPlaying(true);
    setIsExpanded(false);
    addToRecentlyPlayed(genre);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleClose = () => {
    setCurrentGenre(null);
    setNowPlaying(null);
    setIsPlaying(false);
    setIsExpanded(false);
  };

  // Filter and group genres
  const filteredGenres = useMemo(() => filterGenres(searchQuery), [searchQuery]);
  const groupedGenres = useMemo(() => groupGenresByMood(filteredGenres), [filteredGenres]);
  const suggestedGenres = useMemo(() => getSuggestedGenres(recentlyPlayed), [recentlyPlayed]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen pb-24">
      <Header />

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
            <p className="text-lg text-muted-foreground max-w-lg mb-6">
              Tune into curated radio streams that match exactly how you're feeling right now. No algorithms, just vibes.
            </p>
            
            {/* Search Bar */}
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search stations by mood, genre, or vibe..."
            />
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
                {filteredGenres.length} station{filteredGenres.length !== 1 ? "s" : ""} found
              </p>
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
              {filteredGenres.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No stations found for "{searchQuery}"</p>
                  <button 
                    onClick={() => setSearchQuery("")}
                    className="text-primary hover:underline mt-2"
                  >
                    Clear search
                  </button>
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
      {currentGenre && nowPlaying && !isExpanded && (
        <NowPlayingBar
          genre={currentGenre}
          nowPlaying={nowPlaying}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onClose={handleClose}
          onExpand={() => setIsExpanded(true)}
        />
      )}

      {/* Expanded Player */}
      {currentGenre && nowPlaying && isExpanded && (
        <ExpandedPlayer
          genre={currentGenre}
          nowPlaying={nowPlaying}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onClose={() => setIsExpanded(false)}
          onGenreChange={handleGenreClick}
        />
      )}
    </div>
  );
};

export default Index;
