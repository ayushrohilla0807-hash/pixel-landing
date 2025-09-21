import { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/context/i18n";
import { useAuth } from "@/context/auth";
import { Stethoscope, Ambulance } from "lucide-react";

export default function Layout({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useI18n();
  const { auth, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const isActive = (p: string) => (loc.pathname === p ? "text-primary" : "text-muted-foreground hover:text-foreground");

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <div className="h-8 w-8 grid place-items-center rounded-md bg-primary text-primary-foreground shadow-sm">
              <Ambulance className="h-5 w-5" />
            </div>
            <span>Track My Bed</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm">
            <Link to="/ambulances" className={isActive("/ambulances")}>
              {t("nearestAmbulances")}
            </Link>
            <Link to="/doctors" className={isActive("/doctors")}>
              {t("nearbyDoctors")}
            </Link>
            {auth.isAuthenticated && (
              <Link to="/bookings" className={isActive("/bookings")}>
                Bookings
              </Link>
            )}
            {auth.isAuthenticated && auth.role === "provider" && (
              <Link to="/dashboard" className={isActive("/dashboard")}>
                {t("dashboard")}
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setLang(lang === "en" ? "es" : "en")}>{lang.toUpperCase()}</Button>
            {auth.isAuthenticated ? (
              <Button size="sm" variant="secondary" onClick={() => { logout(); nav("/"); }}>{t("logout")}</Button>
            ) : (
              <Button size="sm" onClick={() => nav("/login")}>{t("login")}</Button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border/40">
        <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-muted-foreground flex items-center justify-between">
          <span>© {new Date().getFullYear()} Track My Bed</span>
          <span className="inline-flex items-center gap-1"><Stethoscope className="h-3.5 w-3.5" /> Pune, IN</span>
        </div>
      </footer>
    </div>
  );
}
