import { useState, useRef, useEffect } from "react";
import { Radio, User, Heart, Menu, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

interface HeaderProps {
  onMenuClick?: () => void;
  showAuth?: boolean;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export const Header = ({ 
  onMenuClick, 
  showAuth = true, 
  searchQuery = "",
  onSearchChange 
}: HeaderProps) => {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchExpanded]);

  const handleSearchToggle = () => {
    if (isSearchExpanded) {
      setIsSearchExpanded(false);
      onSearchChange?.("");
    } else {
      setIsSearchExpanded(true);
    }
  };

  const handleClear = () => {
    onSearchChange?.("");
    inputRef.current?.focus();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <div className="container flex items-center justify-between h-16 px-4">
        {/* Logo - hide on mobile when search is expanded */}
        <div className={`flex items-center gap-4 ${isSearchExpanded ? 'hidden sm:flex' : 'flex'}`}>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full pulse-ring" />
              <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Radio className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
            <span className="font-display text-xl font-bold tracking-tight hidden sm:block">
              <span className="gradient-text">Mood</span>
              <span className="text-foreground">Radio</span>
            </span>
          </Link>
        </div>

        {showAuth && (
          <div className="flex items-center gap-2 flex-1 justify-end">
            {/* Expandable Search */}
            <div className={`flex items-center transition-all duration-300 ease-out ${
              isSearchExpanded 
                ? 'flex-1 max-w-md' 
                : 'flex-none'
            }`}>
              {isSearchExpanded ? (
                <div className="relative w-full flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      ref={inputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onSearchChange?.(e.target.value)}
                      placeholder="Search stations..."
                      className="pl-9 pr-8 h-9 bg-card/80 border-border/50 rounded-full text-sm"
                    />
                    {searchQuery && (
                      <button
                        onClick={handleClear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    onClick={handleSearchToggle}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              ) : (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-muted-foreground hover:text-foreground"
                  onClick={handleSearchToggle}
                >
                  <Search className="h-5 w-5" />
                </Button>
              )}
            </div>

            {/* Other buttons - hide when search is expanded on mobile */}
            <div className={`flex items-center gap-2 ${isSearchExpanded ? 'hidden sm:flex' : 'flex'}`}>
              <Link to="/favorites">
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="secondary" size="sm" className="hidden sm:flex gap-2">
                  <User className="h-4 w-4" />
                  Sign In
                </Button>
                <Button variant="ghost" size="icon" className="sm:hidden">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
