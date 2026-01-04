import { supabase } from "@/integrations/supabase/client";

export interface RadioStation {
  name: string;
  streamUrl: string;
  favicon: string;
  country: string;
  tags: string;
  votes: number;
  bitrate: number;
}

export interface RadioResponse {
  success: boolean;
  mood: string;
  stations: RadioStation[];
  count: number;
}

export async function getRadioStations(mood: string): Promise<RadioResponse> {
  const { data, error } = await supabase.functions.invoke('get-radio-stream', {
    body: { mood },
  });

  if (error) {
    console.error('Error calling get-radio-stream:', error);
    throw new Error(error.message || 'Failed to fetch radio stations');
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data as RadioResponse;
}
