import { Genre, MoodInfo } from "@/lib/genres";
import { GenreCard } from "./GenreCard";

interface MoodSectionProps {
  mood: MoodInfo;
  genres: Genre[];
  currentGenreId?: string;
  isPlaying: boolean;
  onGenreClick: (genre: Genre) => void;
}

export const MoodSection = ({
  mood,
  genres,
  currentGenreId,
  isPlaying,
  onGenreClick,
}: MoodSectionProps) => {
  if (genres.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">{mood.icon}</span>
        <div>
          <h2 className="text-xl font-semibold text-foreground">{mood.name}</h2>
          <p className="text-sm text-muted-foreground">{mood.description}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
        {genres.map((genre, index) => (
          <div
            key={genre.id}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 0.03}s` }}
          >
            <GenreCard
              genre={genre}
              onClick={onGenreClick}
              isPlaying={currentGenreId === genre.id && isPlaying}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
