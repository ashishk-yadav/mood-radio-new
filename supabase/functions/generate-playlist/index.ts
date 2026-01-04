import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Song {
  title: string;
  artist: string;
  youtubeUrl: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { music_preference } = await req.json();
    
    if (!music_preference) {
      return new Response(
        JSON.stringify({ error: 'music_preference is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating playlist for:', music_preference);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are a music expert with deep knowledge of all genres, artists, and songs across different eras and regions. Your task is to generate a playlist of exactly 70 songs based on the user's music preference.

IMPORTANT RULES:
1. Generate EXACTLY 70 songs - no more, no less
2. Each song must be a REAL, existing song that can be found on YouTube
3. Include a mix of popular hits and hidden gems
4. Consider the mood, genre, tempo, and cultural context of the preference
5. For Indian/Desi genres, include songs from relevant artists and eras
6. Return the response as a valid JSON array

Return ONLY a JSON array with this exact format (no markdown, no explanation):
[
  {"title": "Song Title", "artist": "Artist Name"},
  ...
]`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a playlist of 70 songs for this music preference: "${music_preference}". Consider the genre, mood, and cultural context. Return only the JSON array.` }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in AI response');
    }

    console.log('AI response received, parsing songs...');

    // Parse the JSON response - handle markdown code blocks if present
    let songsData: { title: string; artist: string }[];
    try {
      let jsonString = content.trim();
      // Remove markdown code blocks if present
      if (jsonString.startsWith('```json')) {
        jsonString = jsonString.slice(7);
      } else if (jsonString.startsWith('```')) {
        jsonString = jsonString.slice(3);
      }
      if (jsonString.endsWith('```')) {
        jsonString = jsonString.slice(0, -3);
      }
      jsonString = jsonString.trim();
      
      songsData = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      throw new Error('Failed to parse playlist from AI response');
    }

    // Generate YouTube URLs for each song
    const playlist: Song[] = songsData.map(song => {
      const searchQuery = encodeURIComponent(`${song.title} ${song.artist} official audio`);
      return {
        title: song.title,
        artist: song.artist,
        youtubeUrl: `https://www.youtube.com/results?search_query=${searchQuery}`
      };
    });

    console.log(`Generated playlist with ${playlist.length} songs`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        music_preference,
        playlist,
        count: playlist.length 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error generating playlist:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to generate playlist' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});