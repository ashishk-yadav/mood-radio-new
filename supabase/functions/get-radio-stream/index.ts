import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RadioStation {
  name: string;
  url: string;
  url_resolved: string;
  favicon: string;
  country: string;
  tags: string;
  votes: number;
  bitrate: number;
}

// Map moods/genres to radio browser search tags
const moodToTags: Record<string, string[]> = {
  // Chill vibes
  'lo-fi beats': ['lofi', 'chillhop', 'relaxing'],
  'ambient dreams': ['ambient', 'chill', 'relax'],
  'jazz cafe': ['jazz', 'smooth jazz', 'cafe'],
  'acoustic chill': ['acoustic', 'folk', 'chill'],
  
  // Party mode
  'edm anthems': ['edm', 'electronic', 'dance'],
  'hip hop bangers': ['hip hop', 'rap', 'hiphop'],
  'latin heat': ['latin', 'reggaeton', 'salsa'],
  'pop hits': ['pop', 'top 40', 'hits'],
  
  // Focus flow
  'classical focus': ['classical', 'orchestra', 'piano'],
  'study beats': ['study', 'focus', 'instrumental'],
  'nature sounds': ['nature', 'ambient', 'relaxing'],
  'deep work': ['electronic', 'ambient', 'minimal'],
  
  // Workout energy
  'power workout': ['workout', 'gym', 'energy'],
  'running beats': ['running', 'cardio', 'electronic'],
  'hiit intensity': ['edm', 'dance', 'energy'],
  'strength training': ['rock', 'metal', 'hard rock'],
  
  // Desi beats
  'bollywood hits': ['bollywood', 'hindi', 'indian'],
  'punjabi party': ['punjabi', 'bhangra', 'indian'],
  'gabru punjabi dhamaka': ['punjabi', 'bhangra', 'indian'],
  'desi hip hop': ['indian', 'hindi', 'hip hop'],
  'sufi soul': ['sufi', 'qawwali', 'indian'],
  
  // Romance
  'love songs': ['love', 'romantic', 'ballad'],
  'r&b vibes': ['rnb', 'r&b', 'soul'],
  'slow jams': ['slow', 'romantic', 'smooth'],
  'acoustic love': ['acoustic', 'love', 'folk'],
  
  // Default fallbacks by general mood
  'chill-vibes': ['chill', 'relax', 'ambient'],
  'party-mode': ['party', 'dance', 'hits'],
  'focus-flow': ['focus', 'study', 'classical'],
  'workout-energy': ['workout', 'energy', 'electronic'],
  'desi-beats': ['bollywood', 'indian', 'hindi'],
  'romance': ['love', 'romantic', 'smooth'],
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { mood } = await req.json();
    
    if (!mood) {
      return new Response(
        JSON.stringify({ error: 'mood is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Fetching radio stream for mood:', mood);

    // Get tags for the mood (case-insensitive matching)
    const moodLower = mood.toLowerCase();
    const tags = moodToTags[moodLower] || 
                 moodToTags[Object.keys(moodToTags).find(key => moodLower.includes(key.toLowerCase()) || key.toLowerCase().includes(moodLower)) || ''] ||
                 [moodLower, 'music'];

    console.log('Using tags:', tags);

    // Try each tag until we find stations
    let stations: RadioStation[] = [];
    
    for (const tag of tags) {
      // Use Radio Browser API to search for stations
      const searchUrl = `https://de1.api.radio-browser.info/json/stations/bytag/${encodeURIComponent(tag)}?limit=20&order=votes&reverse=true&hidebroken=true`;
      
      console.log('Searching:', searchUrl);
      
      const response = await fetch(searchUrl, {
        headers: {
          'User-Agent': 'RadioMoodApp/1.0',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          // Filter for stations with valid URLs and good bitrate
          const validStations = data.filter((s: RadioStation) => 
            s.url_resolved && 
            s.url_resolved.startsWith('http') &&
            s.bitrate >= 64
          );
          
          if (validStations.length > 0) {
            stations = validStations;
            console.log(`Found ${stations.length} stations for tag: ${tag}`);
            break;
          }
        }
      }
    }

    // Fallback: search by name if no stations found by tag
    if (stations.length === 0) {
      const searchUrl = `https://de1.api.radio-browser.info/json/stations/byname/${encodeURIComponent(mood)}?limit=20&order=votes&reverse=true&hidebroken=true`;
      
      console.log('Fallback search by name:', searchUrl);
      
      const response = await fetch(searchUrl, {
        headers: {
          'User-Agent': 'RadioMoodApp/1.0',
        },
      });

      if (response.ok) {
        const data = await response.json();
        stations = data.filter((s: RadioStation) => 
          s.url_resolved && 
          s.url_resolved.startsWith('http')
        );
      }
    }

    // Ultimate fallback: get top voted stations
    if (stations.length === 0) {
      const fallbackUrl = `https://de1.api.radio-browser.info/json/stations/topvote/20`;
      
      console.log('Ultimate fallback to top stations');
      
      const response = await fetch(fallbackUrl, {
        headers: {
          'User-Agent': 'RadioMoodApp/1.0',
        },
      });

      if (response.ok) {
        const data = await response.json();
        stations = data.filter((s: RadioStation) => 
          s.url_resolved && 
          s.url_resolved.startsWith('http')
        );
      }
    }

    if (stations.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No radio stations found for this mood' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Format the response with multiple stations
    const formattedStations = stations.slice(0, 10).map((station: RadioStation) => ({
      name: station.name,
      streamUrl: station.url_resolved,
      favicon: station.favicon || '',
      country: station.country,
      tags: station.tags,
      votes: station.votes,
      bitrate: station.bitrate,
    }));

    console.log(`Returning ${formattedStations.length} stations for mood: ${mood}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        mood,
        stations: formattedStations,
        count: formattedStations.length 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error fetching radio stream:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to fetch radio stream' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
