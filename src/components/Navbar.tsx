import {useText,Language} from "@/lib/language";
import { supabase } from "@/integrations/supabase/client";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X, LogIn, LogOut, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { towns } from "./Destinations";
import Brand from "./Brand";

const navLinks = [{ to: "/", label: "Home" }, ...towns];

const Navbar = () => {
  const tr=useText();
  const location = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    if (navigation === "PUSH" && !location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash, navigation]);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const { user, profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    navigate("/");
    setLogoutDialogOpen(false);
  };

  const [adminId,setAdminId]=useState<string>();
  useEffect(()=>{
    let active=true;
    setAdminId(undefined);
    if(user?.id) void supabase.rpc("has_role",{_role:"admin"}).then(({data,error})=>{
      if(active && !error && data===true)setAdminId(user.id);
    });
    return ()=>{active=false};
  },[user?.id]);
  const displayName = profile?.full_name || user?.email?.split("@")[0] || "";

  return (
    <nav className="site-nav no-print" aria-label={tr("Main")}>
      <div className="braj-width flex items-center justify-between">
        <Link to="/" onClick={() => setOpen(false)}><Brand /></Link>
        <Language/>
        <div id="town-nav" className={open ? "town-nav expanded" : "town-nav"}>
          {navLinks.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)}
              aria-current={location.pathname === to ? "page" : undefined}>
              {tr(label)}
            </Link>
          ))}
          {user ? (
            <div className="auth-actions">
              {adminId && adminId===user.id ? <Link to="/admin" onClick={()=>setOpen(false)}>{tr("Admin Panel")}</Link> :
              <span className="flex items-center gap-1"><User size={16}/><span className="max-w-16 xl:max-w-24 truncate">{displayName}</span></span>}
              <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
                <AlertDialogTrigger asChild>
                  <button className="flex items-center gap-1"><LogOut size={16}/> {tr("Log out")}</button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-border">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-foreground">{tr("Are you sure you want to log out?")}</AlertDialogTitle>
                    <AlertDialogDescription className="text-muted-foreground">
                      BrajSoul
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-muted text-foreground border-border hover:bg-muted/80">{tr("No")}</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSignOut} className="bg-primary text-primary-foreground hover:bg-primary/90">{tr("Yes")}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ) : (
            <Link className="auth-actions" to="/login" onClick={() => setOpen(false)}>
              <LogIn size={16}/> {tr("Login")}
            </Link>
          )}
        </div>
        <Link className="plan-link" to="/yatra-plan" onClick={() => setOpen(false)}>
          {tr("Get Plan")} <ArrowUpRight size={17}/>
        </Link>
        <button className="menu-button" aria-label={tr("Toggle navigation")} aria-expanded={open}
          aria-controls="town-nav" onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
