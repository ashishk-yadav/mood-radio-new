export type MoodCategory = 
  | "chill-vibes"
  | "power-hour"
  | "feel-the-feels"
  | "party-mode"
  | "throwback-zone"
  | "creative-flow"
  | "desi-roots";

export interface MoodInfo {
  id: MoodCategory;
  name: string;
  description: string;
  icon: string;
}

export const moodCategories: MoodInfo[] = [
  { id: "chill-vibes", name: "Chill Vibes", description: "Relax and unwind", icon: "☕" },
  { id: "power-hour", name: "Power Hour", description: "Get pumped up", icon: "💪" },
  { id: "feel-the-feels", name: "Feel the Feels", description: "Emotional journeys", icon: "💔" },
  { id: "party-mode", name: "Party Mode", description: "Dance all night", icon: "🎉" },
  { id: "throwback-zone", name: "Throwback Zone", description: "Nostalgia hits different", icon: "📼" },
  { id: "creative-flow", name: "Creative Flow", description: "Focus and create", icon: "🎨" },
  { id: "desi-roots", name: "Desi Roots", description: "Regional flavors of India", icon: "🇮🇳" },
];

export interface Genre {
  id: string;
  name: string;
  description: string;
  color: string;
  gradient: string;
  listeners: number;
  coverImage: string;
  mood: MoodCategory;
  keywords: string[];
}

export const genres: Genre[] = [
  {
    id: "desi-lofi",
    name: "Desi Lo-Fi / Bollywood Chill Beats",
    description: "Relaxed lo-fi remixes of Bollywood classics",
    color: "genre-lofi",
    gradient: "from-purple-900/80 to-indigo-900/80",
    listeners: 12400,
    coverImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80",
    mood: "chill-vibes",
    keywords: ["lofi", "chill", "relax", "bollywood", "study", "calm"],
  },
  {
    id: "deep-focus-indian",
    name: "Deep Focus / Study with Indian Instrumentals",
    description: "Sitar, tabla & flute for concentration",
    color: "genre-focus",
    gradient: "from-blue-900/80 to-cyan-900/80",
    listeners: 8900,
    coverImage: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=600&q=80",
    mood: "creative-flow",
    keywords: ["focus", "study", "instrumental", "sitar", "tabla", "flute", "concentration"],
  },
  {
    id: "morning-chai",
    name: "Morning Chai / Sunrise Bollywood Hits",
    description: "Start your day with feel-good classics",
    color: "genre-workout",
    gradient: "from-amber-800/80 to-orange-900/80",
    listeners: 15200,
    coverImage: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&q=80",
    mood: "chill-vibes",
    keywords: ["morning", "chai", "sunrise", "feel-good", "happy", "positive"],
  },
  {
    id: "ghazal-sufi-brunch",
    name: "Sunday Morning Ghazals & Sufi Brunch",
    description: "Soulful poetry for lazy weekends",
    color: "genre-acoustic",
    gradient: "from-rose-900/80 to-pink-900/80",
    listeners: 6700,
    coverImage: "https://images.unsplash.com/photo-1609619385002-f40f1df9b7eb?w=600&q=80",
    mood: "chill-vibes",
    keywords: ["ghazal", "sufi", "brunch", "weekend", "soulful", "poetry"],
  },
  {
    id: "indie-desi-bedroom",
    name: "Indie Desi Bedroom Pop 2024–2025",
    description: "Fresh indie artists breaking boundaries",
    color: "genre-anime",
    gradient: "from-violet-900/80 to-purple-900/80",
    listeners: 9300,
    coverImage: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&q=80",
    mood: "creative-flow",
    keywords: ["indie", "bedroom", "pop", "fresh", "new", "2024", "2025"],
  },
  {
    id: "viral-desi-reels",
    name: "Viral Desi TikTok / Instagram Reels Hits",
    description: "Trending sounds taking over your feed",
    color: "genre-latin",
    gradient: "from-pink-600/80 to-red-900/80",
    listeners: 28500,
    coverImage: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=600&q=80",
    mood: "party-mode",
    keywords: ["viral", "tiktok", "instagram", "reels", "trending", "popular"],
  },
  {
    id: "2000s-bollywood-nostalgia",
    name: "2000s–2010s Bollywood Nostalgia",
    description: "The golden era of modern Bollywood",
    color: "genre-nostalgia",
    gradient: "from-yellow-800/80 to-amber-900/80",
    listeners: 22100,
    coverImage: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&q=80",
    mood: "throwback-zone",
    keywords: ["2000s", "2010s", "nostalgia", "bollywood", "classic", "golden"],
  },
  {
    id: "90s-punjabi-throwback",
    name: "90s–2000s Punjabi & Hindi Throwback",
    description: "Classic hits from the cassette era",
    color: "genre-nostalgia",
    gradient: "from-orange-800/80 to-red-900/80",
    listeners: 18400,
    coverImage: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80",
    mood: "throwback-zone",
    keywords: ["90s", "punjabi", "hindi", "throwback", "cassette", "retro"],
  },
  {
    id: "midnight-cruise",
    name: "Late Night Highway / Desi Midnight Cruise",
    description: "Perfect for those 2am drives",
    color: "genre-midnight",
    gradient: "from-slate-900/80 to-blue-950/80",
    listeners: 14200,
    coverImage: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=600&q=80",
    mood: "chill-vibes",
    keywords: ["night", "highway", "drive", "cruise", "midnight", "2am"],
  },
  {
    id: "gym-desi-motivation",
    name: "Gym & Workout Desi Motivation",
    description: "Punjabi + Haryanvi pump-up tracks",
    color: "genre-workout",
    gradient: "from-red-800/80 to-orange-900/80",
    listeners: 11600,
    coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80",
    mood: "power-hour",
    keywords: ["gym", "workout", "motivation", "punjabi", "haryanvi", "pump"],
  },
  {
    id: "cardio-beast-mode",
    name: "Running / Cardio Desi Beast Mode",
    description: "High-BPM Bhangra-EDM for max energy",
    color: "genre-workout",
    gradient: "from-emerald-800/80 to-green-900/80",
    listeners: 8900,
    coverImage: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&q=80",
    mood: "power-hour",
    keywords: ["running", "cardio", "beast", "bhangra", "edm", "energy", "high-bpm"],
  },
  {
    id: "desi-queen-energy",
    name: "Desi Queen Energy / Badtameez Badass Vibes",
    description: "Unapologetic anthems for boss queens",
    color: "genre-latin",
    gradient: "from-fuchsia-800/80 to-pink-900/80",
    listeners: 13800,
    coverImage: "https://images.unsplash.com/photo-1516575334481-f85287c2c82d?w=600&q=80",
    mood: "power-hour",
    keywords: ["queen", "badass", "boss", "empowerment", "anthems", "confident"],
  },
  {
    id: "heartbreak-desi",
    name: "Dil Toot Gaya / Heartbreak Desi Hours",
    description: "When you need to feel all the feels",
    color: "genre-sadboy",
    gradient: "from-gray-800/80 to-slate-900/80",
    listeners: 16500,
    coverImage: "https://images.unsplash.com/photo-1516410529446-2c777cb7366d?w=600&q=80",
    mood: "feel-the-feels",
    keywords: ["heartbreak", "sad", "emotional", "feels", "breakup", "dil"],
  },
  {
    id: "desi-party-anthems",
    name: "Desi Party Anthems / Bhangra × EDM",
    description: "Get the party started right",
    color: "genre-afrobeat",
    gradient: "from-yellow-600/80 to-orange-800/80",
    listeners: 25300,
    coverImage: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80",
    mood: "party-mode",
    keywords: ["party", "anthems", "bhangra", "edm", "dance", "celebration"],
  },
  {
    id: "punjabi-party-reggaeton",
    name: "Punjabi Party / Reggaeton-style Bhangra",
    description: "Dhamaka beats meet Latin fire",
    color: "genre-latin",
    gradient: "from-lime-700/80 to-green-900/80",
    listeners: 19700,
    coverImage: "https://images.unsplash.com/photo-1504680177321-2e6a879aac86?w=600&q=80",
    mood: "party-mode",
    keywords: ["punjabi", "party", "reggaeton", "latin", "dhamaka", "dance"],
  },
  {
    id: "afro-desi-fusion",
    name: "Afro-Desi Fusion & Amapiano × Punjabi",
    description: "Summer vibes crossing continents",
    color: "genre-afrobeat",
    gradient: "from-teal-700/80 to-cyan-900/80",
    listeners: 7800,
    coverImage: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80",
    mood: "party-mode",
    keywords: ["afro", "amapiano", "fusion", "summer", "world", "global"],
  },
  {
    id: "alt-desi-rock",
    name: "Alt-Desi Rock / Indie Hindi Revival 2025",
    description: "Guitar-driven indie revolution",
    color: "genre-midnight",
    gradient: "from-zinc-800/80 to-neutral-900/80",
    listeners: 6400,
    coverImage: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=600&q=80",
    mood: "creative-flow",
    keywords: ["rock", "indie", "guitar", "alternative", "hindi", "revival"],
  },
  {
    id: "synthwave-retro-bollywood",
    name: "Dreamy Synthwave × Retro Bollywood Reworks",
    description: "80s vibes meet Bollywood nostalgia",
    color: "genre-anime",
    gradient: "from-purple-700/80 to-pink-800/80",
    listeners: 5200,
    coverImage: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80",
    mood: "throwback-zone",
    keywords: ["synthwave", "retro", "80s", "dreamy", "electronic", "nostalgia"],
  },
  {
    id: "acoustic-dil-se",
    name: "Acoustic Dil Se Covers & Unplugged Sessions",
    description: "Stripped-down heartfelt performances",
    color: "genre-acoustic",
    gradient: "from-stone-700/80 to-amber-900/80",
    listeners: 9100,
    coverImage: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600&q=80",
    mood: "feel-the-feels",
    keywords: ["acoustic", "unplugged", "covers", "heartfelt", "dil se", "stripped"],
  },
  {
    id: "old-school-romantic",
    name: "Old School Hindi Slow Jams & Romantic Ghazals",
    description: "Timeless love songs for the soul",
    color: "genre-sadboy",
    gradient: "from-rose-800/80 to-red-900/80",
    listeners: 12300,
    coverImage: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&q=80",
    mood: "feel-the-feels",
    keywords: ["romantic", "love", "slow", "ghazal", "old school", "timeless"],
  },
  {
    id: "desi-hyperpop",
    name: "Desi Hyperpop / Glitchcore × Haryanvi Rap",
    description: "Chaotic experimental sounds",
    color: "genre-anime",
    gradient: "from-cyan-600/80 to-blue-800/80",
    listeners: 4100,
    coverImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    mood: "creative-flow",
    keywords: ["hyperpop", "glitchcore", "experimental", "haryanvi", "rap", "chaotic"],
  },
  {
    id: "classical-raga-focus",
    name: "Classical Raga Focus / Modern Indian Minimalism",
    description: "Ancient ragas for modern minds",
    color: "genre-focus",
    gradient: "from-amber-700/80 to-yellow-900/80",
    listeners: 5800,
    coverImage: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600&q=80",
    mood: "creative-flow",
    keywords: ["classical", "raga", "minimalism", "focus", "meditation", "ancient"],
  },
  {
    id: "anime-desi-osts",
    name: "Anime + Desi OSTs / Indian Game Music Vibes",
    description: "Epic soundtracks for gamers",
    color: "genre-anime",
    gradient: "from-indigo-700/80 to-violet-900/80",
    listeners: 7200,
    coverImage: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80",
    mood: "creative-flow",
    keywords: ["anime", "ost", "game", "soundtrack", "epic", "gaming"],
  },
  {
    id: "70s-80s-disco",
    name: "70s–80s Bollywood Funk & Disco Revival",
    description: "Groovy beats from the disco era",
    color: "genre-afrobeat",
    gradient: "from-orange-600/80 to-pink-800/80",
    listeners: 10500,
    coverImage: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80",
    mood: "throwback-zone",
    keywords: ["70s", "80s", "disco", "funk", "groovy", "retro"],
  },
  {
    id: "monsoon-melancholy",
    name: "Rainy Day Desi Indie Folk / Monsoon Melancholy",
    description: "Perfect for chai and barish",
    color: "genre-lofi",
    gradient: "from-slate-700/80 to-gray-900/80",
    listeners: 8600,
    coverImage: "https://images.unsplash.com/photo-1428592953211-077101b2021b?w=600&q=80",
    mood: "feel-the-feels",
    keywords: ["rain", "monsoon", "indie", "folk", "melancholy", "chai", "cozy"],
  },
  // Regional Language Stations
  {
    id: "punjabi-dhamaka",
    name: "Gabru Punjabi Dhamaka",
    description: "High-energy Punjabi beats & bhangra bangers",
    color: "genre-workout",
    gradient: "from-orange-600/80 to-red-800/80",
    listeners: 32500,
    coverImage: "https://images.unsplash.com/photo-1504704911898-68304a7d2807?w=600&q=80",
    mood: "desi-roots",
    keywords: ["punjabi", "bhangra", "gabru", "dhamaka", "punjab", "regional"],
  },
  {
    id: "haryanvi-swag",
    name: "Desi Swag Haryanvi Hits",
    description: "Jaat attitude with bass-heavy beats",
    color: "genre-midnight",
    gradient: "from-emerald-700/80 to-teal-900/80",
    listeners: 18900,
    coverImage: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80",
    mood: "desi-roots",
    keywords: ["haryanvi", "haryana", "jaat", "swag", "desi", "regional"],
  },
  {
    id: "gujarati-garba",
    name: "Garba Raas Gujarati Groove",
    description: "Dandiya nights & festive vibes",
    color: "genre-afrobeat",
    gradient: "from-yellow-500/80 to-orange-700/80",
    listeners: 14200,
    coverImage: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80",
    mood: "desi-roots",
    keywords: ["gujarati", "garba", "dandiya", "navratri", "gujarat", "regional"],
  },
  {
    id: "marathi-masti",
    name: "Mumbai Marathi Masti",
    description: "Lavani beats & Marathi pop fusion",
    color: "genre-latin",
    gradient: "from-amber-600/80 to-rose-800/80",
    listeners: 16800,
    coverImage: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=600&q=80",
    mood: "desi-roots",
    keywords: ["marathi", "lavani", "maharashtra", "mumbai", "masti", "regional"],
  },
  {
    id: "bengali-baul",
    name: "Kolkata Calling / Bengali Beats",
    description: "Rabindra Sangeet meets modern Bangla pop",
    color: "genre-sadboy",
    gradient: "from-sky-700/80 to-indigo-900/80",
    listeners: 12400,
    coverImage: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600&q=80",
    mood: "desi-roots",
    keywords: ["bengali", "bangla", "kolkata", "rabindra", "baul", "regional"],
  },
  {
    id: "tamil-kuthu",
    name: "Chennai Express Kuthu Beats",
    description: "High-octane Tamil dance anthems",
    color: "genre-workout",
    gradient: "from-red-700/80 to-pink-900/80",
    listeners: 21300,
    coverImage: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80",
    mood: "desi-roots",
    keywords: ["tamil", "kuthu", "chennai", "kollywood", "dance", "regional"],
  },
  {
    id: "kannada-sandalwood",
    name: "Sandalwood Kannada Vibes",
    description: "Bengaluru beats & Kannada melodies",
    color: "genre-focus",
    gradient: "from-violet-700/80 to-purple-900/80",
    listeners: 9800,
    coverImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80",
    mood: "desi-roots",
    keywords: ["kannada", "sandalwood", "bengaluru", "karnataka", "melody", "regional"],
  },
];

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  albumArt: string;
}

export interface NowPlaying {
  genreId: string;
  currentTrack: Track;
  upcomingTracks: Track[];
}

// Mock data for now playing
export const getMockNowPlaying = (genreId: string): NowPlaying => {
  const mockTracks: Record<string, Track[]> = {
    "desi-lofi": [
      { id: "1", title: "Tum Hi Ho (Lo-Fi Remix)", artist: "Chill Desi Beats", duration: "3:24", albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100" },
      { id: "2", title: "Agar Tum Saath Ho (Slowed)", artist: "Lo-Fi India", duration: "4:12", albumArt: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=100" },
      { id: "3", title: "Channa Mereya (Chill Mix)", artist: "Bollywood Vibes", duration: "3:45", albumArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100" },
      { id: "4", title: "Kabira (Study Session)", artist: "Desi Lo-Fi", duration: "5:01", albumArt: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=100" },
    ],
    default: [
      { id: "1", title: "Mood Setter", artist: "Radio DJ", duration: "4:00", albumArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100" },
      { id: "2", title: "Vibe Check", artist: "The Collective", duration: "3:30", albumArt: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=100" },
      { id: "3", title: "Flow State", artist: "Ambient Sounds", duration: "5:15", albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100" },
      { id: "4", title: "Night Drive", artist: "Chill Masters", duration: "4:22", albumArt: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=100" },
    ],
  };

  const tracks = mockTracks[genreId] || mockTracks.default;
  
  return {
    genreId,
    currentTrack: tracks[0],
    upcomingTracks: tracks.slice(1),
  };
};

export const getRelatedGenres = (genreId: string): Genre[] => {
  const currentIndex = genres.findIndex(g => g.id === genreId);
  const related: Genre[] = [];
  
  // Get 3 related genres (wrapping around if needed)
  for (let i = 1; i <= 3; i++) {
    const index = (currentIndex + i) % genres.length;
    related.push(genres[index]);
  }
  
  return related;
};
