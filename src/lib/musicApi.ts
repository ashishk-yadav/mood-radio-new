export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  durationSeconds: number;
  streamUrl: string;
  coverImageUrl: string | null;
}

interface GetSongsResponse {
  success: boolean;
  mood: string;
  songs: Song[];
  count: number;
}

const SONGS_API_URL = import.meta.env.VITE_SONGS_API_URL;

export const getSongsByMood = async (mood: string, language?: string): Promise<Song[]> => {
  if (!SONGS_API_URL) {
    console.warn('VITE_SONGS_API_URL not configured, returning mock songs');
    return getMockSongs(mood);
  }

  const response = await fetch(`${SONGS_API_URL}/get-songs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mood, language, limit: 30 }),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch songs: ${response.statusText}`);
  }

  const data: GetSongsResponse = await response.json();
  return data.songs;
};

// Mock songs for development without songs-api deployed
const getMockSongs = (mood: string): Song[] => {
  const mockTitles = [
    "Tum Hi Ho", "Agar Tum Saath Ho", "Channa Mereya", "Kabira",
    "Tere Bina", "Kal Ho Naa Ho", "Ae Dil Hai Mushkil", "Raabta",
    "Ilahi", "Kun Faya Kun", "Khairiyat", "Shayad",
    "Dil Diyan Gallan", "Tera Ban Jaunga", "Pachtaoge", "Bekhayali",
    "Arijit's Dream", "Mann Bharrya", "Tera Yaar Hoon Main", "Phir Bhi Tumko",
    "Hawayein", "Kalank Title", "Tera Fitoor", "Qaafirana",
    "Duniyaa", "Lut Gaye", "Raataan Lambiyan", "Kesariya",
    "Apna Bana Le", "Pasoori"
  ];
  const mockArtists = [
    "Arijit Singh", "Atif Aslam", "Shreya Ghoshal", "Neha Kakkar",
    "A.R. Rahman", "Pritam", "Vishal-Shekhar", "Amit Trivedi"
  ];

  return mockTitles.map((title, i) => ({
    id: `mock-${mood}-${i}`,
    title,
    artist: mockArtists[i % mockArtists.length],
    album: null,
    durationSeconds: 180 + Math.floor(Math.random() * 120),
    // Use a silent audio file for mock - will be replaced by real GCS URLs
    streamUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${(i % 16) + 1}.mp3`,
    coverImageUrl: null,
  }));
};
