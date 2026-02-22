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
      className="genre-card group w-full text-left aspect-[3/4] relative touch-manipulation"
    >
      {/* Background Image */}
      <div className="absolute inset-0 rounded-xl overflow-hidden">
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
      <div className="relative h-full flex flex-col justify-end p-3">
        {/* Playing indicator */}
        {isPlaying && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary/90 text-primary-foreground text-xs font-medium">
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
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300 [@media(hover:none)]:opacity-100">
          <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
            <Play className="h-5 w-5 text-primary-foreground ml-0.5" fill="currentColor" />
          </div>
        </div>

        {/* Text content */}
        <div className="space-y-0.5">
          <h3 className="font-display font-bold text-sm text-foreground leading-tight line-clamp-2">
            {genre.name}
          </h3>
          <p className="text-xs text-foreground/70 line-clamp-2">
            {genre.description}
          </p>
          <div className="flex items-center gap-1 text-xs text-foreground/60 pt-0.5">
            <Users className="h-3 w-3" />
            <span>{genre.listeners.toLocaleString()} listening</span>
          </div>
        </div>
      </div>
    </button>
  );
};
