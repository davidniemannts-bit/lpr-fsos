import { Link } from "@tanstack/react-router";
import { Bird, ClipboardList, Inbox, LogOut, ShieldCheck, MessageCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function BoardHeader({
  title = "Schwarzes Brett",
  subtitle = "Lernpartner:innenrat · Friedensschule Osnabrück",
}: {
  title?: string | undefined;
  subtitle?: string | undefined;
}) {
  const { user, isAdmin, isLpr, signOut } = useAuth();
  const name =
    (user?.user_metadata?.["display_name"] as string | undefined) ??
    (user?.user_metadata?.["username"] as string | undefined);

  return (
    <header className="flex flex-col gap-4 rounded-xl bg-frame px-5 py-4 text-frame-foreground shadow-lg sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <Link to="/" className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-note-paper text-primary shadow-inner">
          <Bird className="size-6" />
        </span>
        <span>
          <span className="block font-hand text-4xl leading-none sm:text-5xl">{title}</span>
          <span className="block text-sm font-semibold tracking-wide opacity-85">{subtitle}</span>
        </span>
      </Link>
      {user && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-full text-sm opacity-85 sm:w-auto">
            Hallo {name}!{isAdmin && " · Admin"}
          </span>
          {isLpr && (\n            <Button asChild variant="secondary" size="sm">\n              <Link to="/nachrichten">\n                <MessageCircle /> Nachrichten\n              </Link>\n            </Button>\n          )}\n          {isAdmin && (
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
