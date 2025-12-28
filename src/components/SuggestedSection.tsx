import { Genre } from "@/lib/genres";
import { GenreCard } from "./GenreCard";
import { Sparkles } from "lucide-react";

interface SuggestedSectionProps {
  genres: Genre[];
  currentGenreId?: string;
  isPlaying: boolean;
  onGenreClick: (genre: Genre) => void;
}

export const SuggestedSection = ({
  genres,
  currentGenreId,
  isPlaying,
  onGenreClick,
}: SuggestedSectionProps) => {
  if (genres.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-5 w-5 text-primary" />
        <div>
          <h2 className="text-xl font-semibold text-foreground">Suggested For You</h2>
          <p className="text-sm text-muted-foreground">Based on your listening history</p>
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
