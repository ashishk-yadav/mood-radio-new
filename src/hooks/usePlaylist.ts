import { useState, useCallback } from 'react';
import { generatePlaylist, PlaylistSong } from '@/lib/playlistApi';
import { useToast } from '@/hooks/use-toast';

interface PlaylistState {
  isLoading: boolean;
  playlist: PlaylistSong[];
  currentIndex: number;
  musicPreference: string | null;
}

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function usePlaylist() {
  const { toast } = useToast();
  const [state, setState] = useState<PlaylistState>({
    isLoading: false,
    playlist: [],
    currentIndex: 0,
    musicPreference: null,
  });

  const shufflePlaylist = useCallback(() => {
    setState(prev => ({
      ...prev,
      playlist: shuffleArray(prev.playlist),
      currentIndex: 0,
    }));
    
    toast({
      title: "Playlist shuffled!",
      description: "Songs have been reshuffled",
    });
  }, [toast]);

  const loadPlaylist = useCallback(async (musicPreference: string) => {
    // If same category is selected and we already have a playlist, just reshuffle
    if (state.musicPreference === musicPreference && state.playlist.length > 0) {
      shufflePlaylist();
      return state.playlist;
    }

    setState(prev => ({ ...prev, isLoading: true, musicPreference }));
    
    try {
      toast({
        title: "Generating playlist...",
        description: `Creating 20 songs for "${musicPreference}"`,
      });

      const response = await generatePlaylist(musicPreference);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        playlist: response.playlist,
        currentIndex: 0,
      }));

      toast({
        title: "Playlist ready!",
        description: `${response.count} songs generated for "${musicPreference}"`,
      });

      return response.playlist;
    } catch (error) {
      console.error('Failed to load playlist:', error);
      
      toast({
        title: "Failed to generate playlist",
        description: error instanceof Error ? error.message : 'Please try again',
        variant: "destructive",
      });

      setState(prev => ({ ...prev, isLoading: false }));
      return [];
    }
  }, [toast, state.musicPreference, state.playlist.length, shufflePlaylist]);

  const getCurrentSong = useCallback(() => {
    if (state.playlist.length === 0) return null;
    return state.playlist[state.currentIndex];
  }, [state.playlist, state.currentIndex]);

  const nextSong = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentIndex: (prev.currentIndex + 1) % prev.playlist.length,
    }));
  }, []);

  const previousSong = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentIndex: prev.currentIndex === 0 
        ? prev.playlist.length - 1 
        : prev.currentIndex - 1,
    }));
  }, []);

  const selectSong = useCallback((index: number) => {
    if (index >= 0 && index < state.playlist.length) {
      setState(prev => ({ ...prev, currentIndex: index }));
    }
  }, [state.playlist.length]);

  return {
    isLoading: state.isLoading,
    playlist: state.playlist,
    currentIndex: state.currentIndex,
    musicPreference: state.musicPreference,
    loadPlaylist,
    getCurrentSong,
    nextSong,
    previousSong,
    selectSong,
    shufflePlaylist,
  };
}