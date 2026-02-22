import { useState, useRef, useCallback } from "react";
import { Header } from "@/components/Header";
import { GenreCard } from "@/components/GenreCard";
import { NowPlayingBar } from "@/components/NowPlayingBar";
import { ExpandedPlayer } from "@/components/ExpandedPlayer";
import { MoodSection } from "@/components/MoodSection";
import { RecentlyPlayedSection } from "@/components/RecentlyPlayedSection";
import { SuggestedSection } from "@/components/SuggestedSection";
import { AudioPlayer, AudioPlayerRef } from "@/components/AudioPlayer";
import { genres, Genre, moodCategories } from "@/lib/genres";
import { filterGenres, groupGenresByMood, getSuggestedGenres } from "@/lib/genreUtils";
import { useRecentlyPlayed } from "@/hooks/useRecentlyPlayed";
import { useMusic } from "@/hooks/useMusic";
import { useAdInjection } from "@/hooks/useAdInjection";
import { Radio } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMemo } from "react";

const Index = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [progress, setProgress] = useState(0);

  const audioPlayerRef = useRef<AudioPlayerRef>(null);
  const { toast } = useToast();
  const { recentlyPlayed, addToRecentlyPlayed, isLoggedIn } = useRecentlyPlayed();

  const {
    currentSong,
    playlist,
    currentIndex,
    currentMood,
    isLoading,
    isPlaying,
    volume,
    actionsRemaining,
    loadPlaylist,
    handlePlayPress,
    advanceToNext,
    togglePlayPause,
    setIsPlaying,
    setVolume,
  } = useMusic();

  const { isAdPlaying, adTimeRemaining, checkForAd } = useAdInjection();

  // Find the genre object for the current mood
  const currentGenre = useMemo(
    () => genres.find((g) => g.name === currentMood) ?? null,
    [currentMood]
  );

  const handleGenreClick = async (genre: Genre) => {
    addToRecentlyPlayed(genre);
    setIsExpanded(false);

    if (currentMood === genre.name && isPlaying) {
      // Same mood, reshuffle
      handlePlayPress();
    } else {
      // New mood
      await loadPlaylist(genre.name);
    }
  };

  const handlePlayPause = () => {
    if (audioPlayerRef.current) {
      if (isPlaying) {
        audioPlayerRef.current.pause();
      } else {
        audioPlayerRef.current.play();
      }
    }
    togglePlayPause();
  };

  const handleClose = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setIsPlaying(false);
    setIsExpanded(false);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    audioPlayerRef.current?.setVolume(newVolume);
  };

  const handleSongEnded = useCallback(async () => {
    if (currentSong && currentMood) {
      const ad = await checkForAd(currentIndex, currentMood, currentSong.title, currentSong.artist);
      if (ad) {
        // For now, skip ad playback (external app handles it)
        // In production, AudioPlayer would play ad.adUrl first
      }
    }
    advanceToNext();
  }, [currentSong, currentMood, currentIndex, checkForAd, advanceToNext]);

  const handleTimeUpdate = useCallback((currentTime: number, duration: number) => {
    setProgress(duration > 0 ? currentTime / duration : 0);
  }, []);

  const handleAudioError = (error: string) => {
    toast({
      title: "Playback Error",
      description: error,
      variant: "destructive",
    });
    advanceToNext();
  };

  // Filter and group genres
  const filteredGenres = useMemo(() => filterGenres(searchQuery), [searchQuery]);
  const groupedGenres = useMemo(() => groupGenresByMood(genres), []);
  const suggestedGenres = useMemo(() => getSuggestedGenres(recentlyPlayed), [recentlyPlayed]);
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen pb-24">
      {/* Hidden Audio Player */}
      <AudioPlayer
        ref={audioPlayerRef}
        song={currentSong}
        isPlaying={isPlaying}
        onEnded={handleSongEnded}
        onError={handleAudioError}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
      />

      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Hero Section */}
      <section className="pt-24 pb-6 px-4">
        <div className="container">
          <div className="max-w-2xl animate-fade-in">
            <div className="flex items-center gap-2 text-primary mb-3">
              <Radio className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">
                Lean-Back Radio
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-balance">
              Music for every{" "}
              <span className="gradient-text">mood</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg">
              Pick a mood and let the music flow. 30 songs, zero effort, pure vibes.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-4 pb-8">
        <div className="container">
          {isSearching ? (
            <div>
              <p className="text-sm text-muted-foreground mb-4">
                {filteredGenres.length} mood{filteredGenres.length !== 1 ? "s" : ""} found for "{searchQuery}"
              </p>
              {filteredGenres.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
                  {filteredGenres.map((genre, index) => (
                    <div key={genre.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.03}s` }}>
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
                  <p className="text-muted-foreground">No moods found</p>
                </div>
              )}
            </div>
          ) : (
            <>
              {recentlyPlayed.length > 0 && (
                <RecentlyPlayedSection
                  genres={recentlyPlayed}
                  currentGenreId={currentGenre?.id}
                  isPlaying={isPlaying}
                  onGenreClick={handleGenreClick}
                  isLoggedIn={isLoggedIn}
                />
              )}

              <SuggestedSection
                genres={suggestedGenres}
                currentGenreId={currentGenre?.id}
                isPlaying={isPlaying}
                onGenreClick={handleGenreClick}
              />

              {moodCategories.map((mood) => {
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
      {currentGenre && currentSong && !isExpanded && (
        <NowPlayingBar
          genre={currentGenre}
          currentSong={currentSong}
          moodName={currentMood || ""}
          isPlaying={isPlaying}
          isLoading={isLoading}
          volume={volume}
          progress={progress}
          isAdPlaying={isAdPlaying}
          adTimeRemaining={adTimeRemaining}
          onPlayPause={handlePlayPause}
          onClose={handleClose}
          onExpand={() => setIsExpanded(true)}
          onVolumeChange={handleVolumeChange}
        />
      )}

      {/* Expanded Player */}
      {currentGenre && isExpanded && (
        <ExpandedPlayer
          genre={currentGenre}
          currentSong={currentSong}
          moodName={currentMood || ""}
          isPlaying={isPlaying}
          isLoading={isLoading}
          volume={volume}
          progress={progress}
          isAdPlaying={isAdPlaying}
          adTimeRemaining={adTimeRemaining}
          onPlayPause={handlePlayPause}
          onClose={() => setIsExpanded(false)}
          onGenreChange={handleGenreClick}
          onVolumeChange={handleVolumeChange}
        />
      )}
    </div>
  );
};

export default Index;
