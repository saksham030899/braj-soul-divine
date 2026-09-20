import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Home, MapPinned } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { applySeo } from "@/lib/applySeo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    applySeo({
      title: "Page Not Found | BrajSoul",
      description: "This BrajSoul page could not be found.",
      path: location.pathname,
      noindex: true,
    });
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="flex min-h-[75vh] items-center justify-center px-4 pb-16 pt-28 text-center">
        <div className="max-w-xl">
          <p className="font-display text-7xl font-bold text-primary sm:text-8xl">404</p>
          <h1 className="mt-4 font-display text-3xl text-foreground sm:text-4xl">
            यह रास्ता ब्रज में नहीं मिला
          </h1>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            The page you are looking for could not be found. Return home or continue planning your Braj Yatra.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/">
                <Home aria-hidden="true" /> Home
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-primary/40 text-primary hover:bg-primary/10">
              <Link to="/yatra-plan">
                <MapPinned aria-hidden="true" /> Get Yatra Plan
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
