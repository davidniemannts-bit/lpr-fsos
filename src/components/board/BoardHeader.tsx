import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ClipboardList,
  Inbox,
  LogOut,
  ShieldCheck,
  MessageCircle,
  Newspaper,
  Paintbrush,
  X,
  Check,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const BOARD_STYLES = {
  original: {
    label: "Original",
    description: "Die gewohnte Pinnwand",
    swatch: "#b88b61",
    variables: {},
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
  const { user, isAdmin, canEdit, features, signOut } = useAuth();
  const [style, setStyle] = useState<BoardStyle>(() => {
    if (typeof window === "undefined") return "original";
    const saved = window.localStorage.getItem(STYLE_STORAGE_KEY);
    return saved && saved in BOARD_STYLES ? (saved as BoardStyle) : "original";
  });
  const [stylePickerOpen, setStylePickerOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const variables = [
      "--cork",
      "--cork-dark",
      "--frame",
      "--ink",
      "--ink-soft",
      "--pin",
      "--note-yellow",
      "--note-pink",
      "--note-blue",
      "--note-green",
      "--note-paper",
      "--tape",
      "--primary",
      "--ring",
      "--frame-foreground",
    ];

    for (const variable of variables) root.style.removeProperty(variable);
    for (const [variable, value] of Object.entries(BOARD_STYLES[style].variables)) {
      root.style.setProperty(variable, value);
    }

    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, style);
    } catch {
      // Die Auswahl funktioniert auch dann, wenn der Browser keinen Speicher erlaubt.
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

  const titles = (
    <span>
      <span className="block font-hand text-4xl leading-none sm:text-5xl">{title}</span>
      <span className="block text-sm font-semibold tracking-wide opacity-85">{subtitle}</span>
    </span>
  );

  return (
    <>
      <header className="flex flex-col gap-4 rounded-xl bg-frame px-5 py-4 text-frame-foreground shadow-lg sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-center gap-3">
          {user ? (
            <button
              type="button"
              onClick={() => setStylePickerOpen(true)}
              aria-label="Stil des Schwarzen Bretts ändern"
              title="Stil des Schwarzen Bretts ändern"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frame-foreground"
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
          {user ? (
            <Link to="/" className="flex items-center gap-3">
              {titles}
            </Link>
          ) : (
            <span className="flex items-center gap-3">{titles}</span>
          )}
        </div>
        {user && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 w-full text-sm opacity-85 sm:w-auto">
              Hallo {name}!{isAdmin && " · Admin"}
            </span>
            {(features.inbox || features.staff) && (
              <Button asChild variant="secondary" size="sm">
                <Link to="/nachrichten">
                  <MessageCircle /> Nachrichten
                </Link>
              </Button>
            )}
            {canEdit && (
              <Button asChild variant="secondary" size="sm">
                <Link to="/redaktion">
                  <Newspaper /> Redaktion
                </Link>
              </Button>
            )}
            {isAdmin && (
              <>
                <Button asChild variant="secondary" size="sm">
                  <Link to="/admin">
                    <ShieldCheck /> Admin
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="sm">
                  <Link to="/kasten">
                    <Inbox /> Kummerkasten
                  </Link>
                </Button>
              </>
            )}
            <Button asChild variant="secondary" size="sm">
              <Link to="/protokolle">
                <ClipboardList /> Protokolle
              </Link>
            </Button>
            <Button variant="secondary" size="sm" onClick={signOut}>
              <LogOut /> Abmelden
            </Button>
          </div>
        )}
      </header>

      {user && stylePickerOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setStylePickerOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="board-style-title"
            aria-describedby="board-style-description"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="board-style-title" className="text-xl font-bold">
                  Stil des Schwarzen Bretts
                </h2>
                <p id="board-style-description" className="mt-1 text-sm text-muted-foreground">
                  Wähle freiwillig ein Design. Deine Auswahl bleibt auf diesem Gerät gespeichert.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStylePickerOpen(false)}
                aria-label="Stilauswahl schließen"
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-2">
              {(Object.entries(BOARD_STYLES) as [BoardStyle, (typeof BOARD_STYLES)[BoardStyle]][]).map(
                ([key, option]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStyle(key)}
                    aria-pressed={style === key}
                    className="flex items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className="size-10 shrink-0 rounded-full border border-black/10 shadow-inner"
                      style={{ backgroundColor: option.swatch }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{option.label}</span>
                      <span className="block text-sm text-muted-foreground">{option.description}</span>
                    </span>
                    {style === key && <Check className="size-5 text-primary" />}
                  </button>
                ),
              )}
            </div>
            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={() => setStylePickerOpen(false)}>
                Fertig
              </Button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
