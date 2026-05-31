import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useLocation } from "@tanstack/react-router";
import { Loader2, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../lib/auth-utils";
import { ADMIN_PRINCIPALS } from "../lib/auth-utils";

// Quotes for random display below the banner
const QUOTES = [
  '"Light is the first of painters. There is no object so foul that intense light will not make it beautiful." — Ralph Waldo Emerson',
  '"Colours are the smiles of nature." — Leigh Hunt',
  '"Light gives of itself freely, filling all available space." — Sir Arthur Eddington',
  '"Where there is much light, the shadow is deep." — Johann Wolfgang von Goethe',
  '"Light: the element from which all life draws its source." — Walter Russell',
  '"Every artist dips his brush in his own soul, and paints his own nature into his pictures." — Henry Ward Beecher',
];

export function Header() {
  const { isAuthenticated, login, logout, isLoggingIn, isInitializing } =
    useAuth();
  const { identity } = useInternetIdentity();
  const location = useLocation();

  const principalStr = identity?.getPrincipal().toString() ?? null;
  const isRealIdentity = !!principalStr && principalStr !== "2vxsx-fae";
  const showAdminLink = isRealIdentity && ADMIN_PRINCIPALS.has(principalStr);

  // Random quote — stable per session (pick once based on date)
  const quoteIndex = new Date().getDate() % QUOTES.length;
  const quote = QUOTES[quoteIndex];

  const navLinks = [
    { to: "/", label: "Gallery" },
    { to: "/collections", label: "Collections" },
    { to: "/about", label: "Über" },
    { to: "/contact", label: "Kontakt" },
    ...(showAdminLink ? [{ to: "/admin", label: "Admin" }] : []),
  ] as const;

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="w-full">
      {/* ── Top navigation bar ── */}
      <div className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between gap-4">
            {/* Artist identity */}
            <Link
              to="/"
              className="flex-shrink-0 group"
              data-ocid="nav.brand_link"
            >
              <div className="flex flex-col leading-none">
                <span className="heading-serif text-sm sm:text-base text-foreground group-hover:text-accent transition-colors duration-200 text-glow-amber">
                  Istvan Seidel
                </span>
                <span className="font-body text-[0.58rem] sm:text-[0.65rem] text-muted-foreground tracking-widest uppercase">
                  Lichtkünstler · Light Artist
                </span>
              </div>
            </Link>

            {/* Navigation */}
            <nav
              className="hidden sm:flex items-center gap-1"
              aria-label="Main navigation"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "px-3 py-1.5 text-sm font-medium rounded transition-colors duration-150",
                    isActive(link.to)
                      ? "text-accent"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  data-ocid={`nav.${link.label.toLowerCase()}_link`}
                >
                  {link.to === "/admin" && (
                    <ShieldCheck className="inline-block w-3 h-3 mr-1 opacity-70" />
                  )}
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Single auth button */}
            <div className="flex-shrink-0">
              {isInitializing ? (
                <Button variant="ghost" size="sm" disabled>
                  <Loader2 className="h-4 w-4 animate-spin" />
                </Button>
              ) : isAuthenticated ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="border-border/70 hover:border-accent/60 hover:text-accent text-muted-foreground"
                  data-ocid="header.logout_button"
                >
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={login}
                  disabled={isLoggingIn}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow-sm font-medium"
                  data-ocid="header.login_button"
                >
                  {isLoggingIn ? (
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <LogIn className="h-3.5 w-3.5 mr-1.5" />
                  )}
                  <span>Sign in</span>
                </Button>
              )}
            </div>
          </div>

          {/* Mobile nav */}
          <div className="sm:hidden flex items-center gap-3 pb-2 overflow-x-auto">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "whitespace-nowrap text-xs font-medium pb-0.5 border-b border-transparent transition-colors",
                  isActive(link.to)
                    ? "text-accent border-accent"
                    : "text-muted-foreground hover:text-foreground",
                )}
                data-ocid={`nav.${link.label.toLowerCase()}_link`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Hero banner — light trails CSS artwork ── */}
      <div className="relative w-full h-48 sm:h-64 md:h-80 overflow-hidden bg-[oklch(0.07_0.004_285)]">
        {/* Radial light source */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 55% 45%, oklch(0.55 0.18 68 / 0.55) 0%, oklch(0.35 0.14 55 / 0.3) 30%, oklch(0.12 0.02 285 / 0) 70%)",
          }}
        />
        {/* Secondary light burst */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 40% 50% at 20% 65%, oklch(0.45 0.15 50 / 0.35) 0%, transparent 60%)",
          }}
        />
        {/* Light trail arcs via SVG */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1400 320"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <filter id="glow-trail">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glow-bright">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Main sweeping arc */}
          <path
            d="M-50,280 C200,240 400,60 700,100 C900,130 1100,200 1450,80"
            fill="none"
            stroke="oklch(0.78 0.18 68)"
            strokeWidth="1.5"
            strokeOpacity="0.8"
            filter="url(#glow-trail)"
          />
          <path
            d="M-50,280 C200,240 400,60 700,100 C900,130 1100,200 1450,80"
            fill="none"
            stroke="oklch(0.9 0.12 70)"
            strokeWidth="0.5"
            strokeOpacity="0.6"
          />
          {/* Secondary arc */}
          <path
            d="M0,180 C150,120 350,220 600,140 C800,80 1050,170 1400,100"
            fill="none"
            stroke="oklch(0.72 0.16 60)"
            strokeWidth="1.2"
            strokeOpacity="0.7"
            filter="url(#glow-trail)"
          />
          {/* Tight loop / spiral element */}
          <path
            d="M400,180 C450,80 580,70 640,140 C700,210 620,280 540,240 C460,200 480,120 560,110"
            fill="none"
            stroke="oklch(0.8 0.17 65)"
            strokeWidth="1.8"
            strokeOpacity="0.75"
            filter="url(#glow-bright)"
          />
          {/* Outer sweeping tail */}
          <path
            d="M100,320 C300,260 500,160 750,180 C950,195 1150,280 1400,200"
            fill="none"
            stroke="oklch(0.65 0.14 55)"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />
          {/* Bright inner core streak */}
          <path
            d="M380,175 C440,100 560,90 610,150"
            fill="none"
            stroke="oklch(0.95 0.1 75)"
            strokeWidth="0.7"
            strokeOpacity="0.9"
            filter="url(#glow-bright)"
          />
        </svg>

        {/* Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.07 0.004 285 / 0.6) 0%, transparent 30%, transparent 70%, oklch(0.07 0.004 285 / 0.8) 100%)",
          }}
        />

        {/* Title overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center px-4">
          <h1
            className="heading-display text-foreground/90 text-glow-amber"
            style={{
              fontSize: "clamp(1.6rem, 5vw, 3.5rem)",
              letterSpacing: "0.12em",
              fontWeight: 25,
            }}
            data-ocid="header.gallery_title"
          >
            Light Art Gallery
          </h1>
          <p className="font-body text-muted-foreground/60 text-xs sm:text-sm tracking-[0.25em] uppercase">
            light artworks
          </p>
        </div>
      </div>

      {/* ── Random quote ── */}
      <div className="bg-card/40 border-b border-border/30 py-3 px-4">
        <p
          className="text-center text-xs sm:text-sm text-muted-foreground/70 italic max-w-2xl mx-auto leading-relaxed"
          data-ocid="header.quote"
        >
          {quote}
        </p>
      </div>
    </header>
  );
}
