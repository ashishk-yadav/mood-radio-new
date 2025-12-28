import { Genre } from "@/lib/genres";
import { GenreCard } from "./GenreCard";
import { Clock, History } from "lucide-react";

interface RecentlyPlayedSectionProps {
  genres: Genre[];
  currentGenreId?: string;
  isPlaying: boolean;
  onGenreClick: (genre: Genre) => void;
  isLoggedIn: boolean;
}

export const RecentlyPlayedSection = ({
  genres,
  currentGenreId,
  isPlaying,
  onGenreClick,
  isLoggedIn,
}: RecentlyPlayedSectionProps) => {
  if (genres.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        {isLoggedIn ? (
          <History className="h-5 w-5 text-primary" />
        ) : (
          <Clock className="h-5 w-5 text-primary" />
        )}
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {isLoggedIn ? "Your Recently Played" : "Continue Listening"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isLoggedIn ? "Pick up where you left off" : "Based on your session"}
          </p>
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
