import { Genre, genres, MoodCategory, moodCategories } from "./genres";

// Filter genres by search query
export const filterGenres = (query: string): Genre[] => {
  if (!query.trim()) return genres;
  
  const searchTerms = query.toLowerCase().split(" ").filter(Boolean);
  
  return genres.filter(genre => {
    const searchableText = [
      genre.name,
      genre.description,
      ...genre.keywords,
    ].join(" ").toLowerCase();
    
    return searchTerms.every(term => searchableText.includes(term));
  });
};

// Group genres by mood
export const groupGenresByMood = (genreList: Genre[]): Map<MoodCategory, Genre[]> => {
  const grouped = new Map<MoodCategory, Genre[]>();
  
  moodCategories.forEach(mood => {
    grouped.set(mood.id, []);
  });
  
  genreList.forEach(genre => {
    const existing = grouped.get(genre.mood) || [];
    grouped.set(genre.mood, [...existing, genre]);
  });
  
  return grouped;
};

// Get suggested genres based on recently played
export const getSuggestedGenres = (recentlyPlayed: Genre[]): Genre[] => {
  if (recentlyPlayed.length === 0) {
    // Return popular genres if no history
    return [...genres]
      .sort((a, b) => b.listeners - a.listeners)
      .slice(0, 6);
  }
  
  // Get moods from recently played
  const recentMoods = new Set(recentlyPlayed.map(g => g.mood));
  
  // Find other genres in same moods that haven't been played
  const recentIds = new Set(recentlyPlayed.map(g => g.id));
  
  const suggestions = genres
    .filter(g => recentMoods.has(g.mood) && !recentIds.has(g.id))
    .sort((a, b) => b.listeners - a.listeners)
    .slice(0, 6);
  
  // If not enough suggestions, add popular ones
  if (suggestions.length < 6) {
    const remaining = genres
      .filter(g => !recentIds.has(g.id) && !suggestions.find(s => s.id === g.id))
      .sort((a, b) => b.listeners - a.listeners)
      .slice(0, 6 - suggestions.length);
    
    suggestions.push(...remaining);
  }
  
  return suggestions;
};
