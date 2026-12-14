import { Link } from "@tanstack/react-router";
import { ClipboardList, Inbox, LogOut, ShieldCheck, MessageCircle, Newspaper } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function BoardHeader({
  title = "Schwarzes Brett",
  subtitle = "Lernpartner:innenrat · Friedensschule Osnabrück",
}: {
  title?: string | undefined;
  subtitle?: string | undefined;
}) {
  const { user, isAdmin, canEdit, features, signOut } = useAuth();
  const name =
    (user?.user_metadata?.["display_name"] as string | undefined) ??
    (user?.user_metadata?.["username"] as string | undefined);

  // Das kreisrunde Logo ist der Anmelde-Link: ohne Anmeldung geht es damit zur Anmeldung,
  // mit Anmeldung zurück zum Brett.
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
    <header className="flex flex-col gap-4 rounded-xl bg-frame px-5 py-4 text-frame-foreground shadow-lg sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div className="flex items-center gap-3">
        {user ? (
          <Link
            to="/"
            aria-label="Zum Schwarzen Brett"
            title="Zum Schwarzen Brett"
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-frame-foreground"
          >
            {logo}
          </Link>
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
          {canEdit && (\n            <Button asChild variant="secondary" size="sm">\n              <Link to="/redaktion">\n                <Newspaper /> Redaktion\n              </Link>\n            </Button>\n          )}\n          {isAdmin && (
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
  );
}
