import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  USERNAME_PATTERN,
  loginEmailsFor,
  normalizeUsername,
  usernameToEmail,
} from "@/lib/username";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "LPR-Anmeldung · Schwarzes Brett Friedensschule Osnabrück" },
      {
        name: "description",
        content:
          "Anmeldung und Registrierung für Mitglieder des Lernpartner:innenrats der Friedensschule Osnabrück.",
      },
      { property: "og:title", content: "LPR-Anmeldung · Schwarzes Brett" },
      {
        property: "og:description",
        content: "Mitglieder des Lernpartner:innenrats melden sich hier an, um Zettel anzupinnen.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function translateError(msg: string) {
  if (/invalid login credentials/i.test(msg)) return "Benutzername oder Passwort stimmt nicht.";
  if (/banned/i.test(msg)) return "Dieses Konto ist gesperrt. Wende dich an eine:n Admin.";
  if (/already registered|already exists/i.test(msg)) return "Diesen Benutzernamen gibt es schon.";
  if (/weak|pwned|known to be/i.test(msg))
    return "Dieses Passwort ist zu leicht zu erraten. Bitte wähle ein anderes.";
  if (/at least/i.test(msg)) return "Das Passwort ist zu kurz (mindestens 6 Zeichen).";
  if (/geschlossen/i.test(msg)) return "Die Registrierung ist gerade geschlossen.";
  if (/LPR/.test(msg)) return "Bitte bestätige, dass du im LPR der Friedensschule Osnabrück bist.";
  if (/Database error/i.test(msg))
    return "Registrierung fehlgeschlagen – den Benutzernamen gibt es vielleicht schon.";
  if (/expired|invalid.*(otp|token)|token.*(invalid|expired)/i.test(msg))
    return "Der Code stimmt nicht oder ist abgelaufen.";
  if (/rate limit|too many/i.test(msg)) return "Zu viele Versuche. Bitte warte kurz.";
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
  const [pending, setPending] = useState<string | null>(null); // Adresse, die auf den Code wartet
  const [code, setCode] = useState("");

  useEffect(() => {
    if (user) navigate({ to: "/", replace: true });
  }, [user, navigate]);

  async function login() {
    for (const email of loginEmailsFor(username)) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error) {
        toast.success("Willkommen zurück!");
        return;
      }
      if (/not confirmed/i.test(error.message)) {
        setPending(email);
        toast.info("Dein Konto ist noch nicht freigegeben.");
        return;
      }
      if (!/invalid login credentials/i.test(error.message)) {
        toast.error(translateError(error.message));
        return;
      }
    }
    toast.error("Benutzername oder Passwort stimmt nicht.");
  }

  async function signup(uname: string) {
    const email = usernameToEmail(uname);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: { username: uname, display_name: displayName.trim() || uname, lpr_confirmed: true },
      },
    });
    if (error) {
      toast.error(translateError(error.message));
      return;
    }
    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      toast.error("Diesen Benutzernamen gibt es schon.");
      return;
    }
    if (data.session) return; // sollte nicht passieren, da Bestätigung nötig ist
    setPending(email);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const uname = normalizeUsername(username);
    if (mode === "signup" && !USERNAME_PATTERN.test(uname)) {
      toast.error("Benutzername: 3–30 Zeichen, nur Buchstaben a–z, Zahlen, Punkt, Strich.");
      return;
    }
    if (!uname) {
      toast.error("Bitte gib deinen Benutzernamen ein.");
      return;
    }
    if (password.length < 6) {
      toast.error("Das Passwort braucht mindestens 6 Zeichen.");
      return;
    }
    if (mode === "signup" && !confirmed) {
      toast.error("Bitte bestätige, dass du im LPR der Friedensschule Osnabrück bist.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") await login();
      else await signup(uname);
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (!pending || code.length < 6) {
      toast.error("Bitte gib den ganzen Code ein.");
      return;
    }
    setBusy(true);
    let { error } = await supabase.auth.verifyOtp({ email: pending, token: code, type: "signup" });
    if (error)
      ({ error } = await supabase.auth.verifyOtp({ email: pending, token: code, type: "email" }));
    setBusy(false);
    if (error) {
      toast.error(translateError(error.message));
      return;
    }
    toast.success("Konto bestätigt – willkommen!");
  }

  async function resend() {
    if (!pending) return;
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: "signup", email: pending });
    setBusy(false);
    if (error) toast.error(translateError(error.message));
    else toast.success("Neuer Code wurde an den Admin geschickt.");
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-ink hover:underline"
        >
          <ArrowLeft className="size-4" /> Zurück zum Brett
        </Link>
        <section className="note tilt-3 relative rounded-sm bg-note-paper px-6 pb-7 pt-9 text-ink sm:px-8">
          <span className="pin" aria-hidden />

          {pending ? (
            <form onSubmit={verify} className="space-y-5">
              <div>
                <MailCheck className="size-8 text-primary" />
                <h1 className="mt-2 font-hand text-5xl leading-none">Code eingeben</h1>
                <p className="mt-2 text-sm text-ink-soft">
                  Dein Bestätigungs-Code ging an den Admin <strong>David Niemann</strong>. Frag ihn
                  nach dem Code – oder warte, bis er dein Konto freigibt. Danach kannst du dich ganz
                  normal anmelden.
                </p>
              </div>
              <div className="flex justify-center">
                <InputOTP
                  maxLength={8}
                  value={code}
                  onChange={setCode}
                  inputMode="numeric"
                  aria-label="Bestätigungs-Code"
                >
                  <InputOTPGroup>
                    {Array.from({ length: 8 }, (_, i) => (
                      <InputOTPSlot key={i} index={i} className="size-9 bg-card text-base" />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Einen Moment …" : "Bestätigen"}
              </Button>
              <div className="flex justify-between text-xs">
                <button
                  type="button"
                  onClick={resend}
                  disabled={busy}
                  className="font-semibold text-ink-soft hover:text-ink hover:underline"
                >
                  Code neu schicken
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPending(null);
                    setCode("");
                    setMode("login");
                  }}
                  className="font-semibold text-ink-soft hover:text-ink hover:underline"
                >
                  Zur Anmeldung
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="font-hand text-5xl leading-none">LPR-Anmeldung</h1>
              <p className="mt-2 text-sm text-ink-soft">
                Für Mitglieder des Lernpartner:innenrats der Friedensschule Osnabrück. Keine eigene
                E-Mail nötig.
              </p>

              <div className="mt-5 grid grid-cols-2 rounded-full bg-secondary p-1 text-sm font-bold">
                {(["login", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      "rounded-full py-1.5 transition-colors",
                      mode === m ? "bg-primary text-primary-foreground shadow" : "text-ink-soft",
                    )}
                  >
                    {m === "login" ? "Anmelden" : "Neu registrieren"}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="username">Benutzername</Label>
                  <Input
                    id="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="z. B. lena.m"
                  />
                </div>
                {mode === "signup" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="display">Angezeigter Name</Label>
                    <Input
                      id="display"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="z. B. Lena"
                      maxLength={40}
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="password">Passwort</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {mode === "signup" && (
                  <>
                    <label className="flex items-start gap-3 rounded-md border border-border bg-note-yellow p-3 text-sm leading-snug">
                      <Checkbox
                        className="mt-0.5"
                        checked={confirmed}
                        onCheckedChange={(v) => setConfirmed(v === true)}
                      />
                      <span>
                        Ich bestätige, dass ich Mitglied im Lernpartner:innenrat (LPR) der
                        Friedensschule Osnabrück bin.
                      </span>
                    </label>
                    <p className="text-xs text-ink-soft">
                      Nach dem Registrieren bekommt der Admin einen Bestätigungs-Code. Erst damit
                      wird dein Konto freigeschaltet.
                    </p>
                  </>
                )}
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? "Einen Moment …" : mode === "login" ? "Anmelden" : "Konto anlegen"}
                </Button>
                {mode === "login" && (
                  <p className="text-center text-xs text-ink-soft">
                    Passwort vergessen? Ein:e Admin kann dir ein neues setzen.
                  </p>
                )}
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
