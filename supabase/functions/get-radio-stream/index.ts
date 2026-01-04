import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RadioGardenChannel {
  _id: string;
  title: string;
  url: string;
  country?: {
    title: string;
  };
  place?: {
    title: string;
  };
}

interface RadioGardenSearchResult {
  hits: {
    hits: Array<{
      _source: RadioGardenChannel;
    }>;
  };
}

// Map moods to search queries for Radio Garden
const moodToSearchQueries: Record<string, string[]> = {
  // Chill vibes
  'lo-fi beats': ['lofi', 'chillhop', 'relaxing music'],
  'ambient dreams': ['ambient', 'chill', 'meditation'],
  'jazz cafe': ['jazz', 'smooth jazz', 'jazz cafe'],
  'acoustic chill': ['acoustic', 'folk music', 'indie folk'],
  
  // Party mode
  'edm anthems': ['edm', 'electronic dance', 'dance music'],
  'hip hop bangers': ['hip hop', 'rap', 'urban'],
  'latin heat': ['latin', 'reggaeton', 'salsa'],
  'pop hits': ['pop', 'top 40', 'hits'],
  
  // Focus flow
  'classical focus': ['classical', 'orchestra', 'piano'],
  'study beats': ['study', 'focus', 'instrumental'],
  'nature sounds': ['nature', 'ambient', 'relaxation'],
  'deep work': ['electronic', 'minimal', 'ambient'],
  
  // Workout energy
  'power workout': ['workout', 'gym', 'energy'],
  'running beats': ['running', 'cardio', 'electronic'],
  'hiit intensity': ['edm', 'dance', 'high energy'],
  'strength training': ['rock', 'metal', 'hard rock'],
  
  // Desi beats
  'bollywood hits': ['bollywood', 'hindi', 'indian'],
  'punjabi party': ['punjabi', 'bhangra', 'punjab'],
  'gabru punjabi dhamaka': ['punjabi', 'bhangra', 'desi'],
  'desi hip hop': ['indian hip hop', 'desi', 'hindi rap'],
  'sufi soul': ['sufi', 'qawwali', 'indian classical'],
  
  // Romance
  'love songs': ['love songs', 'romantic', 'ballads'],
  'r&b vibes': ['rnb', 'r&b', 'soul'],
  'slow jams': ['slow jams', 'romantic', 'smooth'],
  'acoustic love': ['acoustic', 'love songs', 'folk'],
};

async function searchRadioGarden(query: string): Promise<RadioGardenChannel[]> {
  const searchUrl = `https://radio.garden/api/search?q=${encodeURIComponent(query)}`;
  
  console.log('Searching Radio Garden:', searchUrl);
  
  const response = await fetch(searchUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  });

  if (!response.ok) {
    console.error('Radio Garden search failed:', response.status);
    return [];
  }

  const data = await response.json();
  
  // Extract channels from search results
  const channels: RadioGardenChannel[] = [];
  
  if (data.hits?.hits) {
    for (const hit of data.hits.hits) {
      if (hit._source && hit._source.type === 'channel') {
        channels.push({
          _id: hit._source._id || hit._id,
          title: hit._source.title,
          url: hit._source.url,
          country: hit._source.country,
          place: hit._source.place,
        });
      }
    }
  }
  
  return channels;
}

async function getStreamUrl(channelId: string): Promise<string | null> {
  // Radio Garden stream URL format - this returns a redirect to the actual stream
  const streamUrl = `https://radio.garden/api/ara/content/listen/${channelId}/channel.mp3`;
  
  try {
    // Follow the redirect to get the actual stream URL
    const response = await fetch(streamUrl, {
      method: 'HEAD',
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    
    if (response.ok) {
      // Return the final URL after redirects
      return response.url;
    }
  } catch (error) {
    console.error('Error getting stream URL:', error);
  }
  
  // Fallback: return the redirect URL directly (browser will follow it)
  return streamUrl;
}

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

    // Get search queries for the mood
    const moodLower = mood.toLowerCase();
    const searchQueries = moodToSearchQueries[moodLower] || 
                          moodToSearchQueries[Object.keys(moodToSearchQueries).find(key => 
                            moodLower.includes(key.toLowerCase()) || key.toLowerCase().includes(moodLower)
                          ) || ''] ||
                          [moodLower, 'music'];

    console.log('Using search queries:', searchQueries);

    // Try each search query until we find stations
    let channels: RadioGardenChannel[] = [];
    
    for (const query of searchQueries) {
      channels = await searchRadioGarden(query);
      if (channels.length > 0) {
        console.log(`Found ${channels.length} channels for query: ${query}`);
        break;
      }
    }

    // Fallback: search for generic music if no results
    if (channels.length === 0) {
      console.log('Fallback: searching for generic music stations');
      channels = await searchRadioGarden('music radio');
    }

    if (channels.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No radio stations found for this mood' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get stream URLs for the channels (limit to 10)
    const stationsWithStreams = await Promise.all(
      channels.slice(0, 10).map(async (channel) => {
        const streamUrl = await getStreamUrl(channel._id);
        return {
          name: channel.title,
          streamUrl: streamUrl || `https://radio.garden/api/ara/content/listen/${channel._id}/channel.mp3`,
          favicon: `https://radio.garden/api/ara/content/channel/${channel._id}/icon`,
          country: channel.country?.title || 'Unknown',
          tags: mood,
          votes: 0,
          bitrate: 128,
        };
      })
    );

    // Filter out any stations without valid stream URLs
    const validStations = stationsWithStreams.filter(s => s.streamUrl);

    console.log(`Returning ${validStations.length} stations for mood: ${mood}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        mood,
        stations: validStations,
        count: validStations.length 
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
