export interface Genre {
  id: string;
  name: string;
  description: string;
  color: string;
  gradient: string;
  listeners: number;
  coverImage: string;
}

export const genres: Genre[] = [
  {
    id: "chill-lofi",
    name: "Chill Lo-Fi Beats",
    description: "Relaxing beats for studying, working, or unwinding",
    color: "genre-lofi",
    gradient: "from-cyan-500/80 to-teal-600/80",
    listeners: 2847,
    coverImage: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=400&h=400&fit=crop",
  },
  {
    id: "deep-focus",
    name: "Deep Focus",
    description: "Concentration-enhancing ambient sounds for deep work",
    color: "genre-focus",
    gradient: "from-blue-500/80 to-indigo-600/80",
    listeners: 1923,
    coverImage: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=400&fit=crop",
  },
  {
    id: "workout",
    name: "Workout / Gym Motivation",
    description: "High-energy tracks to power your fitness session",
    color: "genre-workout",
    gradient: "from-orange-500/80 to-red-600/80",
    listeners: 3156,
    coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=400&fit=crop",
  },
  {
    id: "nostalgia",
    name: "2000s – 2010s Nostalgia",
    description: "Throwback hits that defined a generation",
    color: "genre-nostalgia",
    gradient: "from-yellow-500/80 to-orange-500/80",
    listeners: 4521,
    coverImage: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
  },
  {
    id: "midnight-cruise",
    name: "Driving at Night",
    description: "Atmospheric vibes for late-night journeys",
    color: "genre-midnight",
    gradient: "from-purple-600/80 to-indigo-800/80",
    listeners: 2134,
    coverImage: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop",
  },
  {
    id: "heartbreak",
    name: "Sad Boi / Heartbreak Hours",
    description: "When you need to feel all the feelings",
    color: "genre-sadboy",
    gradient: "from-slate-500/80 to-blue-700/80",
    listeners: 1876,
    coverImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=400&fit=crop",
  },
  {
    id: "latin-party",
    name: "Latin Party / Reggaeton",
    description: "Hot beats to get the party started",
    color: "genre-latin",
    gradient: "from-pink-500/80 to-rose-600/80",
    listeners: 3789,
    coverImage: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=400&fit=crop",
  },
  {
    id: "afrobeat",
    name: "Afrobeat & Amapiano",
    description: "Summer vibes from across the globe",
    color: "genre-afrobeat",
    gradient: "from-amber-500/80 to-yellow-600/80",
    listeners: 2654,
    coverImage: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=400&h=400&fit=crop",
  },
  {
    id: "acoustic",
    name: "Acoustic Covers",
    description: "Stripped-down versions and campfire sessions",
    color: "genre-acoustic",
    gradient: "from-emerald-500/80 to-green-700/80",
    listeners: 1543,
    coverImage: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400&h=400&fit=crop",
  },
  {
    id: "anime-ost",
    name: "Anime & Game OSTs",
    description: "Epic soundtracks from your favorite series",
    color: "genre-anime",
    gradient: "from-fuchsia-500/80 to-purple-600/80",
    listeners: 2987,
    coverImage: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=400&fit=crop",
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
    "chill-lofi": [
      { id: "1", title: "Coffee Shop Mornings", artist: "Lo-Fi Lucy", duration: "3:24", albumArt: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=100" },
      { id: "2", title: "Rainy Window", artist: "Chillhop Collective", duration: "4:12", albumArt: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=100" },
      { id: "3", title: "Study Session", artist: "Beats by Bloom", duration: "3:45", albumArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100" },
      { id: "4", title: "Midnight Dreams", artist: "Sleepy Vibes", duration: "5:01", albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100" },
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
