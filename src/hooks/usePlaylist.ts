import { useState, useCallback } from 'react';
import { generatePlaylist, PlaylistSong } from '@/lib/playlistApi';
import { useToast } from '@/hooks/use-toast';

interface PlaylistState {
  isLoading: boolean;
  playlist: PlaylistSong[];
  currentIndex: number;
  musicPreference: string | null;
}

export function usePlaylist() {
  const { toast } = useToast();
  const [state, setState] = useState<PlaylistState>({
    isLoading: false,
    playlist: [],
    currentIndex: 0,
    musicPreference: null,
  });

  const loadPlaylist = useCallback(async (musicPreference: string) => {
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
  }, [toast]);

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
  };
}