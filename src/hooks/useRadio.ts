import { useState, useCallback } from "react";
import { getRadioStations, RadioStation } from "@/lib/radioApi";
import { useToast } from "@/hooks/use-toast";

interface RadioState {
  isLoading: boolean;
  stations: RadioStation[];
  currentStationIndex: number;
  currentMood: string | null;
}

export function useRadio() {
  const { toast } = useToast();
  const [state, setState] = useState<RadioState>({
    isLoading: false,
    stations: [],
    currentStationIndex: 0,
    currentMood: null,
  });

  const shuffleStations = useCallback(() => {
    setState(prev => {
      const shuffled = [...prev.stations];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return {
        ...prev,
        stations: shuffled,
        currentStationIndex: 0,
      };
    });

    toast({
      title: "Stations shuffled!",
      description: "Playing from a different station",
    });
  }, [toast]);

  const loadStations = useCallback(async (mood: string) => {
    // If same mood is selected and we have stations, just shuffle
    if (state.currentMood === mood && state.stations.length > 0) {
      shuffleStations();
      return state.stations;
    }

    setState(prev => ({ ...prev, isLoading: true, currentMood: mood }));
    
    try {
      toast({
        title: "Finding radio stations...",
        description: `Searching for "${mood}" streams`,
      });

      const response = await getRadioStations(mood);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        stations: response.stations,
        currentStationIndex: 0,
      }));

      toast({
        title: "Radio ready!",
        description: `Found ${response.count} stations for "${mood}"`,
      });

      return response.stations;
    } catch (error) {
      console.error('Failed to load stations:', error);
      
      toast({
        title: "Failed to find stations",
        description: error instanceof Error ? error.message : 'Please try again',
        variant: "destructive",
      });

      setState(prev => ({ ...prev, isLoading: false }));
      return [];
    }
  }, [toast, state.currentMood, state.stations.length, shuffleStations]);

  const nextStation = useCallback(() => {
    setState(prev => {
      if (prev.stations.length === 0) return prev;
      const nextIndex = (prev.currentStationIndex + 1) % prev.stations.length;
      return { ...prev, currentStationIndex: nextIndex };
    });
  }, []);

  const previousStation = useCallback(() => {
    setState(prev => {
      if (prev.stations.length === 0) return prev;
      const prevIndex = prev.currentStationIndex === 0 
        ? prev.stations.length - 1 
        : prev.currentStationIndex - 1;
      return { ...prev, currentStationIndex: prevIndex };
    });
  }, []);

  const selectStation = useCallback((index: number) => {
    setState(prev => {
      if (index < 0 || index >= prev.stations.length) return prev;
      return { ...prev, currentStationIndex: index };
    });
  }, []);

  const currentStation = state.stations[state.currentStationIndex] || null;

  return {
    stations: state.stations,
    currentStation,
    currentStationIndex: state.currentStationIndex,
    isLoadingStations: state.isLoading,
    loadStations,
    nextStation,
    previousStation,
    selectStation,
    shuffleStations,
  };
}
