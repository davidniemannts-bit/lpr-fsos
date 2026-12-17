import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck, LockKeyhole, Database, Eye, FileCheck2, Users, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { NoAccess } from "@/components/board/NoAccess";
import { AdminControlCenter } from "@/components/admin/AdminControlCenter";
import { UsersPanel } from "@/components/admin/UsersPanel";
import { NewUserPanel } from "@/components/admin/NewUserPanel";
import { PostsPanel } from "@/components/admin/PostsPanel";
import { SettingsPanel } from "@/components/admin/SettingsPanel";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/kontrollzentrum")({
  head: () => ({
    meta: [
      { title: "Admin-Kontrollzentrum · LPR Friedensschule" },
      { name: "description", content: "Eigenständige Verwaltungsseite für berechtigte Administrator:innen." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminControlCenterPage,
});

function AdminControlCenterPage() {
  const { isAdmin, ready, signOut } = useAuth();
  const [activePanel, setActivePanel] = useState<"overview" | "users" | "new" | "posts" | "settings">("overview");
  if (!ready) return null;
  if (!isAdmin) return <NoAccess />;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card px-4 py-4 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/app-logo.png" alt="LPR" className="size-11 rounded-full object-contain" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Friedensschule Osnabrück</p>
              <p className="text-lg font-extrabold">Admin-Kontrollzentrum</p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            <LogOut className="mr-2 size-4" /> Abmelden
          </Button>
        </header>

        <div className="mt-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-7">
          <Link to="/admin" className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition hover:bg-accent">
            <ArrowLeft className="size-4" /> Zur Admin-Verwaltung
          </Link>
          <div className="mt-6 flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-3 text-primary"><ShieldCheck className="size-7" /></div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Eigenständiges Admin-Kontrollzentrum</h1>
              <p className="mt-1 text-sm text-muted-foreground">Eigene Seite unter /admin/kontrollzentrum · nur für angemeldete Administrator:innen</p>
            </div>
          </div>
          <div className="mt-6">
            {activePanel === "overview" ? (
              <AdminControlCenter onNavigate={setActivePanel} />
            ) : (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button type="button" variant="outline" onClick={() => setActivePanel("overview")}>
                    <ArrowLeft className="mr-2 size-4" /> Zur Kontrollzentrum-Übersicht
                  </Button>
                  <span className="text-sm font-semibold text-muted-foreground">
                    {activePanel === "users" ? "Benutzerverwaltung" : activePanel === "new" ? "Neues Konto" : activePanel === "posts" ? "Beitragsverwaltung" : "Bretteinstellungen"}
                  </span>
                </div>
                {activePanel === "users" && <UsersPanel />}
                {activePanel === "new" && <NewUserPanel />}
                {activePanel === "posts" && <PostsPanel />}
                {activePanel === "settings" && <SettingsPanel />}
              </section>
            )}
          </div>
        </div>

        <section className="mt-5 rounded-2xl border bg-card p-4 sm:p-6" aria-labelledby="privacy-title">
          <div className="flex items-center gap-2">
            <LockKeyhole className="size-5 text-primary" />
            <h2 id="privacy-title" className="text-lg font-bold">Datenschutz für den Schulbetrieb</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Diese Seite ist datensparsam gestaltet: Zugriff nur nach Anmeldung und zusätzlicher Admin-Rollenprüfung; keine öffentliche Suchmaschinenindexierung; private Postfächer bleiben auf die jeweils berechtigten Personen beschränkt.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border p-3">
              <div className="flex items-center gap-2 font-semibold"><Users className="size-4" /> Rollen & Zugriff</div>
              <p className="mt-1 text-sm text-muted-foreground">Admin-Funktionen müssen serverseitig autorisiert bleiben. Ein versteckter Button allein ist keine Zugriffssicherung.</p>
            </div>
            <div className="rounded-xl border p-3">
              <div className="flex items-center gap-2 font-semibold"><Eye className="size-4" /> Private Nachrichten</div>
              <p className="mt-1 text-sm text-muted-foreground">Keine pauschale Einsicht in private Chats. Moderation nur mit transparenter Regelung, begrenztem Anlass und dokumentiertem Zugriff.</p>
            </div>
            <div className="rounded-xl border p-3">
              <div className="flex items-center gap-2 font-semibold"><Database className="size-4" /> Datenminimierung</div>
              <p className="mt-1 text-sm text-muted-foreground">Nur Daten exportieren, die für einen konkreten schulischen Zweck erforderlich sind. Exporte sicher speichern und fristgerecht löschen.</p>
            </div>
            <div className="rounded-xl border p-3">
              <div className="flex items-center gap-2 font-semibold"><FileCheck2 className="size-4" /> Vor Freigabe prüfen</div>
              <p className="mt-1 text-sm text-muted-foreground">Verantwortliche Stelle, Rechtsgrundlage, Auftragsverarbeitung, Speicherfristen, Betroffeneninformationen und schulische Freigabe müssen dokumentiert sein.</p>
            </div>
          </div>
          <p className="mt-4 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
            Wichtig: Die technische Umsetzung allein macht eine Schul-App nicht automatisch DSGVO-konform. Vor dem Einsatz müssen Schulleitung bzw. verantwortliche Stelle und Datenschutzbeauftragte insbesondere Hosting/Unterauftragnehmer, Datenübermittlungen, Aufbewahrung, Rechtsgrundlage und Datenschutzhinweise prüfen. Diese Seite ersetzt keine rechtliche Prüfung.
          </p>
        </section>
      </div>
    </main>
  );
}
