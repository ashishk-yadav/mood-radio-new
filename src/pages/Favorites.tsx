import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Radio, Music, User, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const Favorites = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-24 px-4 pb-8">
        <div className="container max-w-4xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to stations
          </Link>

          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Heart className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold">Your Favorites</h1>
              <p className="text-muted-foreground">
                Save genres, shows, and log songs you love
              </p>
            </div>
          </div>

          <Tabs defaultValue="genres" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-secondary/50 mb-8">
              <TabsTrigger value="genres" className="gap-2">
                <Radio className="h-4 w-4" />
                Genres
              </TabsTrigger>
              <TabsTrigger value="shows" className="gap-2">
                <User className="h-4 w-4" />
                Shows & DJs
              </TabsTrigger>
              <TabsTrigger value="songs" className="gap-2">
                <Music className="h-4 w-4" />
                Liked Songs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="genres">
              <div className="text-center py-16 text-muted-foreground">
                <Radio className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="font-display text-lg font-semibold mb-2">
                  No favorite genres yet
                </h3>
                <p className="text-sm mb-4">
                  Heart your favorite stations to see them here
                </p>
                <Link to="/">
                  <Button variant="secondary">Explore Stations</Button>
                </Link>
              </div>
            </TabsContent>

            <TabsContent value="shows">
              <div className="text-center py-16 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="font-display text-lg font-semibold mb-2">
                  No favorite shows yet
                </h3>
                <p className="text-sm mb-4">
                  Follow DJs and shows to get notified when they're live
                </p>
                <Button variant="secondary" disabled>
                  Coming Soon
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="songs">
              <div className="text-center py-16 text-muted-foreground">
                <Music className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="font-display text-lg font-semibold mb-2">
                  No liked songs yet
                </h3>
                <p className="text-sm mb-4">
                  Like songs while listening to keep a log of your favorites
                </p>
                <Link to="/">
                  <Button variant="secondary">Start Listening</Button>
                </Link>
              </div>
            </TabsContent>
          </Tabs>

          {/* Sign in prompt */}
          <div className="mt-12 p-6 rounded-2xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-center">
            <h3 className="font-display text-lg font-semibold mb-2">
              Sign in to sync your favorites
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create an account to access your favorites across all your devices
            </p>
            <Link to="/auth">
              <Button className="gradient-border">Sign In</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Favorites;
