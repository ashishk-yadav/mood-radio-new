import { Radio, User, Heart, Menu, Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface HeaderProps {
  onMenuClick?: () => void;
  showAuth?: boolean;
  onSearchClick?: () => void;
}

export const Header = ({ onMenuClick, showAuth = true, onSearchClick }: HeaderProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <div className="container flex items-center justify-between h-16 px-4">
        <div className="flex items-center gap-4">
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
            <span className="font-display text-xl font-bold tracking-tight">
              <span className="gradient-text">Mood</span>
              <span className="text-foreground">Radio</span>
            </span>
          </Link>
        </div>

        {showAuth && (
          <div className="flex items-center gap-2">
            {onSearchClick && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-muted-foreground hover:text-foreground"
                onClick={onSearchClick}
              >
                <SearchIcon className="h-5 w-5" />
              </Button>
            )}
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
        )}
      </div>
    </header>
  );
};
