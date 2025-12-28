import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Genre, genres } from "@/lib/genres";

const LOCAL_STORAGE_KEY = "mood_radio_recently_played";
const MAX_RECENT = 6;

interface RecentlyPlayedItem {
  genreId: string;
  playedAt: string;
}

export const useRecentlyPlayed = () => {
  const [recentlyPlayed, setRecentlyPlayed] = useState<Genre[]>([]);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Get user auth state
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load recently played
  useEffect(() => {
    const loadRecentlyPlayed = async () => {
      setIsLoading(true);
      
      if (user) {
        // For logged-in users, get from favorite_genres as a proxy for history
        // In a real app, you'd have a separate listening_history table
        const { data } = await supabase
          .from("favorite_genres")
          .select("genre_id, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(MAX_RECENT);

        if (data) {
          const recentGenres = data
            .map(item => genres.find(g => g.id === item.genre_id))
            .filter((g): g is Genre => g !== undefined);
          setRecentlyPlayed(recentGenres);
        }
      } else {
        // For anonymous users, use localStorage
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          try {
            const items: RecentlyPlayedItem[] = JSON.parse(stored);
            const recentGenres = items
              .map(item => genres.find(g => g.id === item.genreId))
              .filter((g): g is Genre => g !== undefined);
            setRecentlyPlayed(recentGenres);
          } catch {
            setRecentlyPlayed([]);
          }
        }
      }
      
      setIsLoading(false);
    };

    loadRecentlyPlayed();
  }, [user]);

  // Add to recently played
  const addToRecentlyPlayed = useCallback((genre: Genre) => {
    if (user) {
      // For logged-in users, we'll track via favorites (simplified)
      // Real implementation would have a separate history table
      return;
    }

    // For anonymous users, update localStorage
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    let items: RecentlyPlayedItem[] = stored ? JSON.parse(stored) : [];
    
    // Remove if already exists
    items = items.filter(item => item.genreId !== genre.id);
    
    // Add to front
    items.unshift({
      genreId: genre.id,
      playedAt: new Date().toISOString(),
    });
    
    // Keep only MAX_RECENT
    items = items.slice(0, MAX_RECENT);
    
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    
    // Update state
    const recentGenres = items
      .map(item => genres.find(g => g.id === item.genreId))
      .filter((g): g is Genre => g !== undefined);
    setRecentlyPlayed(recentGenres);
  }, [user]);

  return {
    recentlyPlayed,
    addToRecentlyPlayed,
    isLoading,
    isLoggedIn: !!user,
  };
};

