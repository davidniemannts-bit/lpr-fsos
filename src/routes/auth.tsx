import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { USERNAME_PATTERN, normalizeUsername, usernameToEmail } from "@/lib/username";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "LPR-Anmeldung · Schwarzes Brett Friedensschule Osnabrück" },
      { name: "description", content: "Anmeldung für Mitglieder des Lernpartner:innenrats der Friedensschule Osnabrück." },
      { property: "og:title", content: "LPR-Anmeldung · Schwarzes Brett" },
      { property: "og:description", content: "Mitglieder des Lernpartner:innenrats melden sich hier an, um das Brett zu bearbeiten." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function translateError(msg: string) {
  if (/invalid login credentials/i.test(msg)) return "Benutzername oder Passwort stimmt nicht.";
  if (/already registered|already exists/i.test(msg)) return "Diesen Benutzernamen gibt es schon.";
  if (/weak|pwned|known to be/i.test(msg)) return "Dieses Passwort ist zu leicht zu erraten. Bitte wähle ein anderes.";
  if (/at least/i.test(msg)) return "Das Passwort ist zu kurz (mindestens 6 Zeichen).";
  if (/LPR/.test(msg)) return "Bitte bestätige, dass du im LPR der Friedensschule Osnabrück bist.";
  if (/Database error/i.test(msg)) return "Registrierung fehlgeschlagen. Bitte prüfe Benutzername und Häkchen.";
  return msg;
}

function AuthPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate({ to: "/", replace: true });
  }, [user, navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const uname = normalizeUsername(username);
    if (!USERNAME_PATTERN.test(uname)) {
      { toast.error("Benutzername: 3–30 Zeichen, nur Buchstaben a–z, Zahlen, Punkt, Strich."); return; }
    }
    if (password.length < 6) { toast.error("Das Passwort braucht mindestens 6 Zeichen."); return; }
    if (mode === "signup" && !confirmed) {
      { toast.error("Bitte bestätige, dass du im LPR der Friedensschule Osnabrück bist."); return; }
    }

    setBusy(true);
    const email = usernameToEmail(uname);
    const { error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { username: uname, display_name: displayName.trim() || uname, lpr_confirmed: true },
            },
          });
    setBusy(false);
    if (error) { toast.error(translateError(error.message)); return; }
    toast.success(mode === "login" ? "Willkommen zurück!" : "Konto angelegt – du kannst jetzt mitschreiben.");
    navigate({ to: "/", replace: true });
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-ink hover:underline">
          <ArrowLeft className="size-4" /> Zurück zum Brett
        </Link>
        <section className="note tilt-3 relative rounded-sm bg-note-paper px-6 pb-7 pt-9 text-ink sm:px-8">
          <span className="pin" aria-hidden />
          <h1 className="font-hand text-5xl leading-none">LPR-Anmeldung</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Für Mitglieder des Lernpartner:innenrats der Friedensschule Osnabrück. Keine E-Mail nötig.
          </p>

          <div className="mt-5 grid grid-cols-2 rounded-full bg-secondary p-1 text-sm font-bold">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn("rounded-full py-1.5 transition-colors", mode === m ? "bg-primary text-primary-foreground shadow" : "text-ink-soft")}
              >
                {m === "login" ? "Anmelden" : "Neu registrieren"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">Benutzername</Label>
              <Input id="username" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="z. B. lena.m" />
            </div>
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="display">Angezeigter Name</Label>
                <Input id="display" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="z. B. Lena" maxLength={40} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="password">Passwort</Label>
              <Input id="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {mode === "signup" && (
              <label className="flex items-start gap-3 rounded-md border border-border bg-note-yellow p-3 text-sm leading-snug">
                <Checkbox className="mt-0.5" checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} />
                <span>Ich bestätige, dass ich Mitglied im Lernpartner:innenrat (LPR) der Friedensschule Osnabrück bin.</span>
              </label>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Einen Moment …" : mode === "login" ? "Anmelden" : "Konto anlegen"}
            </Button>
            {mode === "login" && (
              <p className="text-center text-xs text-ink-soft">
                Passwort vergessen? Leg dir einfach ein neues Konto mit anderem Benutzernamen an.
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
