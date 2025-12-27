import { useState } from "react";
import { Header } from "@/components/Header";
import { GenreCard } from "@/components/GenreCard";
import { NowPlayingBar } from "@/components/NowPlayingBar";
import { ExpandedPlayer } from "@/components/ExpandedPlayer";
import { genres, Genre, getMockNowPlaying, NowPlaying } from "@/lib/genres";
import { Sparkles } from "lucide-react";

const Index = () => {
  const [currentGenre, setCurrentGenre] = useState<Genre | null>(null);
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleGenreClick = (genre: Genre) => {
    setCurrentGenre(genre);
    setNowPlaying(getMockNowPlaying(genre.id));
    setIsPlaying(true);
    setIsExpanded(false);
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

  return (
    <div className="min-h-screen pb-24">
      <Header />

      {/* Hero Section */}
      <section className="pt-24 pb-8 px-4">
        <div className="container">
          <div className="max-w-2xl animate-fade-in">
            <div className="flex items-center gap-2 text-primary mb-3">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">
                10 Live Stations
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

      {/* Genre Grid */}
      <section className="px-4 pb-8">
        <div className="container">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {genres.map((genre, index) => (
              <div
                key={genre.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <GenreCard
                  genre={genre}
                  onClick={handleGenreClick}
                  isPlaying={currentGenre?.id === genre.id && isPlaying}
                />
              </div>
            ))}
          </div>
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
