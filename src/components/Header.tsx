import { useState, useRef, useEffect } from "react";
import { Radio, User, Heart, Menu, Search, X, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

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
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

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

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getUserInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  const getUserDisplayName = () => {
    if (user?.user_metadata?.name) return user.user_metadata.name;
    if (user?.email) return user.email.split("@")[0];
    return "User";
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50 pt-[env(safe-area-inset-top)]">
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
                      placeholder="Search moods..."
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
              
              {loading ? (
                <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {getUserInitials()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{getUserDisplayName()}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/account" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Account Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="secondary" size="sm" className="hidden sm:flex gap-2">
                      <User className="h-4 w-4" />
                      Sign In
                    </Button>
                    <Button variant="ghost" size="icon" className="sm:hidden">
                      <User className="h-5 w-5" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
