import { supabase } from "@/integrations/supabase/client";

export interface PlaylistSong {
  title: string;
  artist: string;
  youtubeUrl: string;
}

export interface PlaylistResponse {
  success: boolean;
  music_preference: string;
  playlist: PlaylistSong[];
  count: number;
  error?: string;
}

export async function generatePlaylist(musicPreference: string): Promise<PlaylistResponse> {
  const { data, error } = await supabase.functions.invoke('generate-playlist', {
    body: { music_preference: musicPreference },
  });

  if (error) {
    console.error('Error calling generate-playlist:', error);
    throw new Error(error.message || 'Failed to generate playlist');
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data as PlaylistResponse;
}