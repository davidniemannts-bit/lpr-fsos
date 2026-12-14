import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText, Settings, UserPlus, Users, SlidersHorizontal, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { BoardHeader } from "@/components/board/BoardHeader";
import { NoAccess } from "@/components/board/NoAccess";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersPanel } from "@/components/admin/UsersPanel";
import { AdminToolsPanel } from "@/components/admin/AdminToolsPanel";
import { NewUserPanel } from "@/components/admin/NewUserPanel";
import { PostsPanel } from "@/components/admin/PostsPanel";
import { SettingsPanel } from "@/components/admin/SettingsPanel";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin-Bereich · Schwarzes Brett LPR Friedensschule" },
      { name: "description", content: "Benutzer, Rechte, Beiträge und Einstellungen des Schwarzen Bretts verwalten." },
      { property: "og:title", content: "Admin-Bereich · Schwarzes Brett" },
      { property: "og:description", content: "Interner Verwaltungsbereich des Lernpartner:innenrats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, isPrimaryAdmin, ready } = useAuth();
  const [activeTab, setActiveTab] = useState("users");
  if (!ready) return null;
  if (!isAdmin) return <NoAccess />;

  const tab = "flex-1 gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold sm:text-sm data-[state=active]:bg-ink data-[state=active]:text-note-paper";

  return (
    <main className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <BoardHeader />
      <div className="board-frame mt-5 px-3 pb-10 pt-6 sm:px-8 sm:pt-8">
        <Link to="/" className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold text-ink shadow-sm">
          <ArrowLeft className="size-4" /> Zum Brett
        </Link>
        <div className="mt-5 rounded-2xl bg-note-paper p-4 text-ink shadow-xl sm:p-6">
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">Admin-Bereich</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {isPrimaryAdmin
              ? "Als david.niemann kannst du Adminrechte anderer Konten verwalten. Admins können sich weiterhin nicht gegenseitig sperren oder löschen."
              : "Nur david.niemann kann Adminrechte vergeben oder entziehen. Admins können sich gegenseitig nicht sperren oder löschen."}
          </p>
          <Link to="/admin/kontrollzentrum" className="mt-4 flex items-center gap-3 rounded-xl border-2 border-ink/15 bg-white p-4 font-bold text-ink shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <ShieldCheck className="size-6 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block">Eigenständiges Admin-Kontrollzentrum</span>
              <span className="mt-0.5 block text-xs font-normal text-ink-soft">Eigene Seite mit Verwaltungsübersicht, Prüfungen und Exporten öffnen.</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-5">
            <TabsList className="flex h-auto w-full flex-wrap gap-1 rounded-full bg-secondary p-1">
              <TabsTrigger value="tools" className={tab}><SlidersHorizontal className="size-4" /> Übersicht</TabsTrigger>
              <TabsTrigger value="users" className={tab}><Users className="size-4" /> Benutzer</TabsTrigger>
              <TabsTrigger value="new" className={tab}><UserPlus className="size-4" /> Neu</TabsTrigger>
              <TabsTrigger value="posts" className={tab}><FileText className="size-4" /> Beiträge</TabsTrigger>
              <TabsTrigger value="settings" className={tab}><Settings className="size-4" /> Einstellungen</TabsTrigger>
            </TabsList>
            <TabsContent value="tools" className="mt-5"><AdminToolsPanel onNavigateTab={setActiveTab} isPrimaryAdmin={isPrimaryAdmin} /></TabsContent>
            <TabsContent value="users" className="mt-5"><UsersPanel /></TabsContent>
            <TabsContent value="new" className="mt-5"><NewUserPanel /></TabsContent>
            <TabsContent value="posts" className="mt-5"><PostsPanel /></TabsContent>
            <TabsContent value="settings" className="mt-5"><SettingsPanel /></TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  );
}
