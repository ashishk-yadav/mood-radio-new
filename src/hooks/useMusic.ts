import { useState, useCallback, useRef } from "react";
import { Song, getSongsByMood } from "@/lib/musicApi";
import { useToast } from "@/hooks/use-toast";

const MAX_ACTIONS_PER_HOUR = 5;
const ONE_HOUR_MS = 60 * 60 * 1000;

// Fisher-Yates shuffle
const shuffleArray = <T,>(arr: T[]): T[] => {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const useMusic = () => {
  const [playlist, setPlaylist] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentMood, setCurrentMood] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(75);

  const actionTimestamps = useRef<number[]>([]);
  const { toast } = useToast();

  const getActionsRemaining = useCallback(() => {
    const now = Date.now();
    actionTimestamps.current = actionTimestamps.current.filter(
      (ts) => now - ts < ONE_HOUR_MS
    );
    return MAX_ACTIONS_PER_HOUR - actionTimestamps.current.length;
  }, []);

  const canPerformAction = useCallback(() => {
    return getActionsRemaining() > 0;
  }, [getActionsRemaining]);

  const recordAction = useCallback(() => {
    actionTimestamps.current.push(Date.now());
  }, []);

  const currentSong = playlist[currentIndex] ?? null;

  // Load a new playlist for a mood (new mood or refresh after 30 songs)
  const loadPlaylist = useCallback(async (mood: string, isAutoRefresh = false) => {
    if (!isAutoRefresh) {
      if (!canPerformAction()) {
        toast({
          title: "Hourly limit reached",
          description: "Music will keep playing! Limit resets as time passes.",
        });
        return false;
      }
      recordAction();
    }

    setIsLoading(true);
    try {
      const songs = await getSongsByMood(mood);
      setPlaylist(songs);
      setCurrentIndex(0);
      setCurrentMood(mood);
      setIsPlaying(true);
      return true;
    } catch (error) {
      console.error("Failed to load playlist:", error);
      toast({
        title: "Error",
        description: "Failed to load songs. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [canPerformAction, recordAction, toast]);

  // Reshuffle current list (same mood Play press)
  const handlePlayPress = useCallback(() => {
    if (!canPerformAction()) {
      toast({
        title: "Hourly limit reached",
        description: "Music will keep playing! Limit resets as time passes.",
      });
      return;
    }
    recordAction();

    if (playlist.length > 0) {
      const currentSongId = playlist[currentIndex]?.id;
      const shuffled = shuffleArray(playlist);
      // Pick a different song to start if possible
      const newIndex = shuffled.findIndex((s) => s.id !== currentSongId);
      setPlaylist(shuffled);
      setCurrentIndex(newIndex >= 0 ? newIndex : 0);
      setIsPlaying(true);
    }
  }, [canPerformAction, recordAction, playlist, currentIndex, toast]);

  // Advance to next song (called on song end)
  const advanceToNext = useCallback(async () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < playlist.length) {
      setCurrentIndex(nextIndex);
    } else if (currentMood) {
      // Batch exhausted — auto-fetch new 30 (not counted as action)
      await loadPlaylist(currentMood, true);
    }
  }, [currentIndex, playlist.length, currentMood, loadPlaylist]);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  return {
    currentSong,
    playlist,
    currentIndex,
    currentMood,
    isLoading,
    isPlaying,
    volume,
    actionsRemaining: getActionsRemaining(),
    loadPlaylist,
    handlePlayPress,
    advanceToNext,
    togglePlayPause,
    setIsPlaying,
    setVolume,
  };
};
