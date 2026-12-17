import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronRight,
  ClipboardList,
  Home,
  Inbox,
  LogOut,
  MessageCircle,
  Newspaper,
  Palette,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const BOARD_STYLES = {
  original: {
    label: "Pinnwand",
    description: "Das ursprüngliche LPR-Design",
    swatch: "#b88b61",
    variables: {},
  },
  ipad: {
    label: "iPad Service",
    description: "Revolutionäres Glasdesign in Eisblau und Electric Blue",
    swatch: "#dce8f8",
    variables: {
      "--cork": "oklch(0.965 0.012 245)",
      "--cork-dark": "oklch(0.91 0.025 245)",
      "--frame": "oklch(0.31 0.045 255)",
      "--ink": "oklch(0.22 0.035 255)",
      "--ink-soft": "oklch(0.46 0.025 255)",
      "--pin": "oklch(0.59 0.19 250)",
      "--note-yellow": "oklch(0.98 0.035 95)",
      "--note-pink": "oklch(0.97 0.035 5)",
      "--note-blue": "oklch(0.96 0.035 230)",
      "--note-green": "oklch(0.96 0.045 155)",
      "--note-paper": "oklch(1 0 0)",
      "--tape": "oklch(0.98 0.01 245 / 65%)",
      "--primary": "oklch(0.55 0.19 250)",
      "--ring": "oklch(0.55 0.19 250)",
      "--frame-foreground": "oklch(0.98 0.008 245)",
    },
  },
  ocean: {
    label: "Ozean",
    description: "Frische Blau- und Türkistöne",
    swatch: "#4b91a8",
    variables: {
      "--cork": "oklch(0.78 0.07 220)",
      "--cork-dark": "oklch(0.66 0.08 225)",
      "--frame": "oklch(0.35 0.08 235)",
      "--ink": "oklch(0.24 0.05 245)",
      "--ink-soft": "oklch(0.42 0.05 245)",
      "--pin": "oklch(0.57 0.17 205)",
      "--note-yellow": "oklch(0.95 0.07 95)",
      "--note-pink": "oklch(0.91 0.06 350)",
      "--note-blue": "oklch(0.92 0.06 220)",
      "--note-green": "oklch(0.92 0.07 165)",
      "--note-paper": "oklch(0.99 0.006 220)",
      "--tape": "oklch(0.96 0.02 210 / 70%)",
      "--primary": "oklch(0.48 0.11 215)",
      "--ring": "oklch(0.48 0.11 215)",
      "--frame-foreground": "oklch(0.97 0.02 220)",
    },
  },
  forest: {
    label: "Wald",
    description: "Ruhige Grün- und Naturtöne",
    swatch: "#66866a",
    variables: {
      "--cork": "oklch(0.76 0.07 145)",
      "--cork-dark": "oklch(0.63 0.08 145)",
      "--frame": "oklch(0.34 0.07 150)",
      "--ink": "oklch(0.23 0.035 150)",
      "--ink-soft": "oklch(0.41 0.04 150)",
      "--pin": "oklch(0.55 0.16 35)",
      "--note-yellow": "oklch(0.95 0.09 100)",
      "--note-pink": "oklch(0.91 0.06 15)",
      "--note-blue": "oklch(0.91 0.05 220)",
      "--note-green": "oklch(0.92 0.08 145)",
      "--note-paper": "oklch(0.99 0.008 100)",
      "--tape": "oklch(0.96 0.025 100 / 70%)",
      "--primary": "oklch(0.43 0.09 150)",
      "--ring": "oklch(0.43 0.09 150)",
      "--frame-foreground": "oklch(0.97 0.025 100)",
    },
  },
  midnight: {
    label: "Mitternacht",
    description: "Dunkler Rahmen mit hellen Notizzetteln",
    swatch: "#343b55",
    variables: {
      "--cork": "oklch(0.37 0.045 260)",
      "--cork-dark": "oklch(0.29 0.05 260)",
      "--frame": "oklch(0.22 0.04 265)",
      "--ink": "oklch(0.23 0.025 255)",
      "--ink-soft": "oklch(0.4 0.025 255)",
      "--pin": "oklch(0.64 0.16 25)",
      "--note-yellow": "oklch(0.94 0.08 95)",
      "--note-pink": "oklch(0.9 0.06 5)",
      "--note-blue": "oklch(0.9 0.055 230)",
      "--note-green": "oklch(0.91 0.07 150)",
      "--note-paper": "oklch(0.98 0.008 255)",
      "--tape": "oklch(0.96 0.02 255 / 70%)",
      "--primary": "oklch(0.48 0.09 250)",
      "--ring": "oklch(0.48 0.09 250)",
      "--frame-foreground": "oklch(0.96 0.02 255)",
    },
  },
} as const;

type BoardStyle = keyof typeof BOARD_STYLES;
const STYLE_STORAGE_KEY = "lpr-board-style";

export function BoardHeader({
  title = "Schwarzes Brett",
  subtitle = "Lernpartner:innenrat · Friedensschule Osnabrück",
}: {
  title?: string | undefined;
  subtitle?: string | undefined;
}) {
  const { user, isAdmin, isLpr, canEdit, features, signOut } = useAuth();
  const [style, setStyle] = useState<BoardStyle>(() => {
    if (typeof window === "undefined") return "original";
    try {
      const saved = window.localStorage.getItem(STYLE_STORAGE_KEY);
      return saved && Object.prototype.hasOwnProperty.call(BOARD_STYLES, saved) ? (saved as BoardStyle) : "original";
    } catch {
      return "original";
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [designWidgetOpen, setDesignWidgetOpen] = useState(false);
  const [liquidGlass, setLiquidGlass] = useState(() => {
    if (typeof window === "undefined") return false;
    try { return window.localStorage.getItem("lpr-liquid-glass") === "on"; } catch { return false; }
  });
  const [legacyHeader, setLegacyHeader] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("lpr-board-header-mode") === "legacy";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("lpr-board-header-mode", legacyHeader ? "legacy" : "menu");
    } catch {
      // Der Oberflächenmodus funktioniert auch ohne Browser-Speicher.
    }
  }, [legacyHeader]);

  useEffect(() => {
    const root = document.documentElement;
    if (liquidGlass) root.dataset.liquidGlass = "on";
    else delete root.dataset.liquidGlass;
    try { window.localStorage.setItem("lpr-liquid-glass", liquidGlass ? "on" : "off"); } catch { /* Optionaler lokaler Speicher. */ }
  }, [liquidGlass]);

  useEffect(() => {
    const root = document.documentElement;
    if (style === "ipad") root.dataset.boardStyle = "ipad";
    else delete root.dataset.boardStyle;
    const variables = [
      "--cork", "--cork-dark", "--frame", "--ink", "--ink-soft", "--pin",
      "--note-yellow", "--note-pink", "--note-blue", "--note-green",
      "--note-paper", "--tape", "--primary", "--ring", "--frame-foreground",
    ];

    for (const variable of variables) root.style.removeProperty(variable);
    for (const [variable, value] of Object.entries(BOARD_STYLES[style]?.variables ?? {})) {
      root.style.setProperty(variable, value);
    }

    if (style === "ipad") {
      document.body.style.backgroundImage = "none";
    } else {
      document.body.style.removeProperty("background-image");
    }

    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, style);
    } catch {
      // Die Designauswahl bleibt auch ohne Browser-Speicher nutzbar.
    }
  }, [style]);

  const name =
    (user?.user_metadata?.["display_name"] as string | undefined) ??
    (user?.user_metadata?.["username"] as string | undefined);

  const logo = (
    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-note-paper shadow-inner ring-2 ring-frame/25">
      <img src="/app-logo.png" alt="" className="size-11 object-contain" />
    </span>
  );

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="flex flex-col gap-4 rounded-xl bg-frame px-5 py-4 text-frame-foreground shadow-lg sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-center gap-3">
          {user ? (
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Menü öffnen"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              title="Menü öffnen"
              className="rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frame-foreground"
            >
              {logo}
            </button>
          ) : (
            <Link
              to="/auth"
              aria-label="Zur Anmeldung"
              title="Zur Anmeldung"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frame-foreground"
            >
              {logo}
            </Link>
          )}
          <span>
            <span className="block font-hand text-4xl leading-none sm:text-5xl">{title}</span>
            <span className="block text-sm font-semibold tracking-wide opacity-85">{subtitle}</span>
          </span>
        </div>
        {user && (
          <span className="text-sm opacity-85">
            Hallo {name}!{isAdmin && " · Admin"}
          </span>
        )}
      </header>

      {user && legacyHeader && (
        <nav aria-label="Alte Navigation" className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-frame/95 p-3 text-frame-foreground shadow-md">
          {(features.inbox || features.staff) && (
            <Button asChild variant="secondary" size="sm"><Link to="/nachrichten"><MessageCircle /> Nachrichten</Link></Button>
          )}
          {canEdit && (
            <Button asChild variant="secondary" size="sm"><Link to="/redaktion"><Newspaper /> Redaktion</Link></Button>
          )}
          {isAdmin && (
            <>
              <Button asChild variant="secondary" size="sm"><Link to="/admin"><ShieldCheck /> Admin</Link></Button>
              <Button asChild variant="secondary" size="sm"><Link to="/kasten"><Inbox /> Kummerkasten</Link></Button>
            </>
          )}
          {(isLpr || isAdmin) && (
            <Button asChild variant="secondary" size="sm"><Link to="/protokolle"><ClipboardList /> Protokolle</Link></Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => { void signOut(); }}><LogOut /> Abmelden</Button>
        </nav>
      )}

      {user && menuOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-md sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeMenu();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lpr-menu-title"
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-white/60 bg-card/95 p-5 text-card-foreground shadow-2xl backdrop-blur-xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {logo}
                <div>
                  <h2 id="lpr-menu-title" className="text-xl font-extrabold">LPR-Menü</h2>
                  <p className="text-sm text-muted-foreground">
                    {name || "Angemeldet"}{isAdmin ? " · Administrator" : isLpr ? " · LPR-Mitglied" : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Menü schließen"
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-6">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Home className="size-3.5" /> Navigation
              </p>
              <nav className="grid gap-2">
                <Link
                  to="/"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-3 font-semibold transition-colors hover:bg-secondary"
                >
                  <Home className="size-5 text-primary" />
                  <span className="flex-1">Schwarzes Brett</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>

                {(features.inbox || features.staff) && (
                  <Link
                    to="/nachrichten"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-3 font-semibold transition-colors hover:bg-secondary"
                  >
                    <MessageCircle className="size-5 text-primary" />
                    <span className="flex-1">Nachrichten</span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>
                )}

                {canEdit && (
                  <Link
                    to="/redaktion"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-3 font-semibold transition-colors hover:bg-secondary"
                  >
                    <Newspaper className="size-5 text-primary" />
                    <span className="flex-1">Redaktion</span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>
                )}

                {(isLpr || isAdmin) && (
                  <Link
                    to="/protokolle"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-3 font-semibold transition-colors hover:bg-secondary"
                  >
                    <ClipboardList className="size-5 text-primary" />
                    <span className="flex-1">Protokolle</span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>
                )}

                {isAdmin && (
                  <>
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3 font-semibold transition-colors hover:bg-primary/10"
                    >
                      <ShieldCheck className="size-5 text-primary" />
                      <span className="flex-1">Admin</span>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </Link>
                    <Link
                      to="/kasten"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3 font-semibold transition-colors hover:bg-primary/10"
                    >
                      <Inbox className="size-5 text-primary" />
                      <span className="flex-1">Kummerkasten</span>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </Link>
                  </>
                )}
              </nav>
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <Button
                type="button"
                variant="secondary"
                className="w-full justify-start"
                onClick={() => setLegacyHeader((current) => !current)}
              >
                {legacyHeader ? "Zur neuen Oberfläche wechseln" : "Zur alten Oberfläche zurück"}
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                {legacyHeader ? "Die neue Navigation wird wieder aktiviert." : "Stellt die bisherigen Navigations-Buttons oben wieder her."}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-5">
              <div className="min-w-0">
                <p className="text-sm font-bold">Oberfläche</p>
                <p className="text-xs text-muted-foreground">Aktuell: {BOARD_STYLES[style].label}</p>
              </div>
              <Button type="button" size="sm" variant="outline" className="shrink-0 rounded-full" onClick={() => setDesignWidgetOpen(true)}>
                <Palette className="mr-1.5 size-4" /> Design
              </Button>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  closeMenu();
                  void signOut();
                }}
              >
                <LogOut className="mr-2 size-4" /> Abmelden
              </Button>
              <Button type="button" onClick={closeMenu}>Fertig</Button>
            </div>
          </section>
        </div>
      )}
      {user && menuOpen && designWidgetOpen && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDesignWidgetOpen(false);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="lpr-design-widget-title" className="w-full max-w-sm rounded-[26px] border border-white/70 bg-card/95 p-5 text-card-foreground shadow-2xl backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 id="lpr-design-widget-title" className="text-lg font-extrabold">Design auswählen</h3>
                <p className="text-xs text-muted-foreground">Die Änderung wird sofort übernommen.</p>
              </div>
              <button type="button" onClick={() => setDesignWidgetOpen(false)} aria-label="Designauswahl schließen" className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary">
                <X className="size-5" />
              </button>
            </div>
            <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-3">
              <span className="min-w-0"><span className="block text-sm font-bold">Liquid Glass</span><span className="block text-xs text-muted-foreground">Transparente Glasflächen und sanfte Unschärfe</span></span>
              <button type="button" role="switch" aria-checked={liquidGlass} aria-label="Liquid Glass einschalten" onClick={() => setLiquidGlass((value) => !value)} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${liquidGlass ? "bg-primary" : "bg-muted-foreground/35"}`}><span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-transform ${liquidGlass ? "translate-x-6" : "translate-x-1"}`} /></button>
            </div>
            <div className="grid gap-2">
              {(Object.entries(BOARD_STYLES) as [BoardStyle, (typeof BOARD_STYLES)[BoardStyle]][]).map(([key, option]) => (
                <button key={key} type="button" onClick={() => setStyle(key)} aria-pressed={style === key} className="flex items-center gap-3 rounded-2xl border border-border bg-background/75 p-3 text-left transition-all hover:-translate-y-0.5 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="size-9 shrink-0 rounded-xl border border-black/10 shadow-inner" style={{ backgroundColor: option.swatch }} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">{option.description}</span>
                  </span>
                  {style === key && <Check className="size-4 shrink-0 text-primary" />}
                </button>
              ))}
            </div>
            <Button type="button" className="mt-4 w-full rounded-full" onClick={() => setDesignWidgetOpen(false)}>Fertig</Button>
          </section>
        </div>
      )}
    </>
  );
}
