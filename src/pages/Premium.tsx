import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Crown, ArrowLeft } from "lucide-react";

const Premium = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <Crown className="h-16 w-16 text-primary mb-6" />
      <h1 className="font-display text-3xl font-bold mb-2">Premium Coming Soon</h1>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        Ad-free listening, unlimited mood switches, and exclusive content. Stay tuned!
      </p>
      <Link to="/">
        <Button variant="secondary" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to MoodRadio
        </Button>
      </Link>
    </div>
  );
};

export default Premium;
