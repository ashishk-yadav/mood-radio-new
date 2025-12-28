import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Genre } from "@/lib/genres";
import { GenreCard } from "./GenreCard";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  value: string;
  onChange: (value: string) => void;
  results: Genre[];
  currentGenreId?: string;
  isPlaying: boolean;
  onGenreClick: (genre: Genre) => void;
}

export const SearchOverlay = ({
  isOpen,
  onClose,
  value,
  onChange,
  results,
  currentGenreId,
  isPlaying,
  onGenreClick,
}: SearchOverlayProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGenreClick = (genre: Genre) => {
    onGenreClick(genre);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-md animate-fade-in">
      <div className="container max-w-4xl mx-auto px-4 pt-6">
        {/* Search Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Search stations by mood, genre, or vibe..."
              className="pl-12 pr-4 h-14 text-lg bg-card border-border/50 rounded-xl"
            />
          </div>
          <button
            onClick={onClose}
            className="p-3 rounded-xl bg-card border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-[calc(100vh-140px)] pb-8">
          {value.trim() ? (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {results.length} station{results.length !== 1 ? "s" : ""} found
              </p>
              {results.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {results.map((genre, index) => (
                    <div
                      key={genre.id}
                      className="animate-slide-up"
                      style={{ animationDelay: `${index * 0.03}s` }}
                    >
                      <GenreCard
                        genre={genre}
                        onClick={handleGenreClick}
                        isPlaying={currentGenreId === genre.id && isPlaying}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No stations found for "{value}"</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Start typing to search for stations...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
