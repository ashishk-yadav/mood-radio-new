import { Users, Play } from "lucide-react";
import { Genre } from "@/lib/genres";
import { cn } from "@/lib/utils";

interface GenreCardProps {
  genre: Genre;
  onClick: (genre: Genre) => void;
  isPlaying?: boolean;
}

export const GenreCard = ({ genre, onClick, isPlaying }: GenreCardProps) => {
  return (
    <button
      onClick={() => onClick(genre)}
      className="genre-card group w-full text-left aspect-[4/5] relative"
    >
      {/* Background Image */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden">
        <img
          src={genre.coverImage}
          alt={genre.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t",
          genre.gradient,
          "opacity-80"
        )} />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex flex-col justify-end p-4">
        {/* Playing indicator */}
        {isPlaying && (
          <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/90 text-primary-foreground text-xs font-medium">
            <div className="flex items-center gap-0.5 h-3">
              <span className="equalizer-bar w-0.5 bg-current rounded-full" />
              <span className="equalizer-bar w-0.5 bg-current rounded-full" />
              <span className="equalizer-bar w-0.5 bg-current rounded-full" />
              <span className="equalizer-bar w-0.5 bg-current rounded-full" />
            </div>
            LIVE
          </div>
        )}

        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
            <Play className="h-7 w-7 text-primary-foreground ml-1" fill="currentColor" />
          </div>
        </div>

        {/* Text content */}
        <div className="space-y-1">
          <h3 className="font-display font-bold text-lg text-foreground leading-tight line-clamp-2">
            {genre.name}
          </h3>
          <p className="text-sm text-foreground/70 line-clamp-2">
            {genre.description}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-foreground/60 pt-1">
            <Users className="h-3.5 w-3.5" />
            <span>{genre.listeners.toLocaleString()} listening</span>
          </div>
        </div>
      </div>
    </button>
  );
};
