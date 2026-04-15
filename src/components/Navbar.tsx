import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Menu, X, LogIn, LogOut, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/mathura", label: "Mathura" },
  { to: "/vrindavan", label: "Vrindavan" },
  { to: "/barsana", label: "Barsana" },
  { to: "/nandgaon", label: "Nandgaon" },
  { to: "/gokul", label: "Gokul" },
  { to: "/kahaniyan", label: "कहानियाँ" },
  { to: "/yatra", label: "यात्रा" },
  { to: "/bazaar", label: "बाज़ार" },
  { to: "/yatra-planner", label: "Yatra Planner" },
];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { user, profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link to="/" className="font-display text-2xl text-primary font-bold tracking-wide">
          BrajSoul
        </Link>
        <div className="hidden md:flex gap-8">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location.pathname === l.to ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <span className="flex items-center gap-2 text-sm text-foreground">
                <User size={16} className="text-primary" />
                {displayName}
              </span>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground border border-border rounded-lg px-4 py-2 hover:text-primary hover:border-primary/30 transition-colors"
              >
                <LogOut size={16} />
                लॉगआउट
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center gap-2 text-sm font-medium text-primary border border-primary/30 rounded-lg px-4 py-2 hover:bg-primary/10 transition-colors"
            >
              <LogIn size={16} />
              लॉगिन
            </Link>
          )}
          <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden bg-background border-b border-border px-4 pb-4 space-y-2">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`block py-2 text-sm font-medium ${
                location.pathname === l.to ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <span className="block py-2 text-sm text-foreground">{displayName}</span>
              <button
                onClick={() => { handleSignOut(); setOpen(false); }}
                className="block py-2 text-sm font-medium text-muted-foreground"
              >
                लॉगआउट
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-medium text-primary"
            >
              लॉगिन
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
