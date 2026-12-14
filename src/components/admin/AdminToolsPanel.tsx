import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Activity, ArrowUpRight, CalendarDays, ClipboardList, FileText,
  Inbox, Lightbulb, MessageSquare, Search, Settings2, ShieldCheck, Users,
} from "lucide-react";
import { boardQuery } from "@/lib/board";
import { listUsers } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const destinations = [
  { title: "Benutzer verwalten", description: "Konten suchen, freigeben, sperren, Rollen und Funktionsrechte ändern.", to: "/admin", icon: Users, section: "Benutzer" },
  { title: "Neue Konten anlegen", description: "Mitgliederkonten direkt erstellen und optional Redaktion zuweisen.", to: "/admin", icon: ShieldCheck, section: "Neu" },
  { title: "Beiträge moderieren", description: "Beiträge prüfen, als wichtig markieren oder entfernen.", to: "/admin", icon: FileText, section: "Beiträge" },
  { title: "Brett-Einstellungen", description: "Titel, Untertitel, Hinweis und Registrierungs-/Beitragsfreigabe ändern.", to: "/admin", icon: Settings2, section: "Einstellungen" },
  { title: "Ideen & Kummerkasten", description: "Eingaben lesen, als erledigt markieren oder entfernen.", to: "/kasten", icon: Lightbulb },
  { title: "Protokolle", description: "Sitzungsprotokolle öffnen und bearbeiten.", to: "/protokolle", icon: ClipboardList },
  { title: "Interne Nachrichten", description: "Zum internen Posteingang und Mitarbeitenden-Chat wechseln.", to: "/nachrichten", icon: MessageSquare },
] as const;

export function AdminToolsPanel() {
  const fetchUsers = useServerFn(listUsers);
  const board = useQuery(boardQuery);
  const users = useQuery({ queryKey: ["admin-users"], queryFn: () => fetchUsers() });
  const [query, setQuery] = useState("");

  const actions = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("de");
    return destinations.filter((item) =>
      !term || item.title.toLocaleLowerCase("de").includes(term) ||
      item.description.toLocaleLowerCase("de").includes(term)
    );
  }, [query]);

  const metrics = [
    { label: "Benutzerkonten", value: users.data?.length, icon: Users },
    { label: "Beiträge am Brett", value: board.data?.posts.length, icon: FileText },
    { label: "Kommende Termine", value: board.data?.events.length, icon: CalendarDays },
    { label: "Ratsmitglieder", value: board.data?.members.length, icon: ShieldCheck },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold">Verwaltungszentrale</h2>
          <p className="mt-1 text-sm text-ink-soft">Echte Verwaltungsbereiche des LPR-Dashboards – mit Live-Daten aus der bestehenden Anwendung.</p>
        </div>
        <Badge variant="secondary" className="w-fit gap-1"><Activity className="size-3" /> Live-Übersicht</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between text-ink-soft">
                <span className="text-sm">{metric.label}</span><Icon className="size-4" />
              </div>
              <p className="mt-2 text-3xl font-extrabold tabular-nums">
                {metric.value === undefined ? "…" : metric.value}
              </p>
            </article>
          );
        })}
      </div>

      {(users.error || board.error) && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          Die Live-Übersicht konnte nicht vollständig geladen werden. Öffne den jeweiligen Verwaltungsbereich, um den Fehler genauer zu sehen.
        </p>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Verwaltungsbereich suchen …" className="pl-9" />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              to={item.to}
              onClick={() => {
                if ("section" in item) sessionStorage.setItem("lpr-admin-tab", item.section);
              }}
              className="group flex items-start gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-secondary"
            >
              <span className="rounded-lg bg-secondary p-2 text-ink"><Icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-bold">{item.title}<ArrowUpRight className="size-4 opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                <span className="mt-1 block text-sm text-ink-soft">{item.description}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="rounded-xl border bg-secondary/60 p-4 text-sm">
        <p className="font-bold">Sicherheitsprinzip</p>
        <p className="mt-1 text-ink-soft">Die Verwaltungsaktionen verwenden die bestehenden Admin-Prüfungen und Datenbankregeln. Private Nachrichteninhalte werden in dieser Übersicht nicht angezeigt. Nicht vorhandene Funktionen werden nicht als fertig ausgegeben.</p>
      </div>
    </section>
  );
}
