import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Activity, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList, FileText,
  Inbox, KeyRound, Lightbulb, Lock, MessageSquare, Pencil, PlusCircle,
  RefreshCw, Search, Settings2, ShieldCheck, Star, Trash2, Unlock, UserCheck, UserPlus, Users,
} from "lucide-react";
import { boardQuery } from "@/lib/board";
import { listUsers } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type AdminTab = "users" | "new" | "posts" | "settings";
type AdminAction = {
  title: string;
  description: string;
  group: string;
  tab?: AdminTab;
  to?: "/" | "/kasten" | "/protokolle" | "/nachrichten";
  primaryOnly?: boolean;
};

const actions: AdminAction[] = [
  { title: "Benutzerliste öffnen", description: "Alle Konten und ihren Freigabestatus ansehen.", group: "Konten", tab: "users" },
  { title: "Konten durchsuchen", description: "Nach Anzeigename oder Benutzername suchen.", group: "Konten", tab: "users" },
  { title: "Ausstehende Freigaben", description: "Konten anzeigen, die noch freigegeben werden müssen.", group: "Konten", tab: "users" },
  { title: "Konto freigeben", description: "Ein wartendes Konto für die Anmeldung freischalten.", group: "Konten", tab: "users" },
  { title: "Anzeigenamen ändern", description: "Den sichtbaren Namen eines Kontos bearbeiten.", group: "Konten", tab: "users" },
  { title: "Passwort zurücksetzen", description: "Ein neues Passwort für ein Konto setzen.", group: "Konten", tab: "users" },
  { title: "Konto sperren", description: "Ein Nicht-Admin-Konto mit optionalem Grund sperren.", group: "Konten", tab: "users" },
  { title: "Kontosperre aufheben", description: "Ein gesperrtes Konto wieder freischalten.", group: "Konten", tab: "users" },
  { title: "Konto löschen", description: "Ein Nicht-Admin-Konto nach Bestätigung entfernen.", group: "Konten", tab: "users" },
  { title: "Redaktionsrechte vergeben", description: "Bearbeitungsrechte für Termine, Rat und Protokolle setzen.", group: "Konten", tab: "users" },
  { title: "Einzelrechte verwalten", description: "Individuelle Funktionen für freigegebene Konten schalten.", group: "Konten", tab: "users" },
  { title: "Adminrechte verwalten", description: "Adminrolle vergeben oder entziehen – nur durch den Hauptadmin.", group: "Konten", tab: "users", primaryOnly: true },
  { title: "Neues Konto anlegen", description: "Ein Benutzerkonto direkt im Adminbereich erstellen.", group: "Konten", tab: "new" },
  { title: "Beiträge verwalten", description: "Alle veröffentlichten Zettel aufrufen.", group: "Beiträge", tab: "posts" },
  { title: "Beitrag wichtig markieren", description: "Einen Beitrag oben am Brett anpinnen oder lösen.", group: "Beiträge", tab: "posts" },
  { title: "Beitrag abhängen", description: "Einen nicht mehr benötigten Beitrag nach Rückfrage entfernen.", group: "Beiträge", tab: "posts" },
  { title: "Bretttitel ändern", description: "Den Haupttitel des Schwarzen Bretts anpassen.", group: "Einstellungen", tab: "settings" },
  { title: "Untertitel ändern", description: "Den erklärenden Untertitel bearbeiten.", group: "Einstellungen", tab: "settings" },
  { title: "Ankündigung bearbeiten", description: "Den Hinweis oben auf dem Brett aktualisieren oder leeren.", group: "Einstellungen", tab: "settings" },
  { title: "Registrierung steuern", description: "Neue Selbstregistrierungen öffnen oder schließen.", group: "Einstellungen", tab: "settings" },
  { title: "Beitragserstellung steuern", description: "Festlegen, ob normale Mitglieder eigene Zettel anpinnen dürfen.", group: "Einstellungen", tab: "settings" },
  { title: "Kummerkasten prüfen", description: "Ideen und Rückmeldungen öffnen und bearbeiten.", group: "Weitere Bereiche", to: "/kasten" },
  { title: "Protokollübersicht öffnen", description: "Vorhandene Sitzungsprotokolle aufrufen.", group: "Weitere Bereiche", to: "/protokolle" },
  { title: "Protokoll bearbeiten", description: "Ein Protokoll auswählen und im vorhandenen Editor ändern.", group: "Weitere Bereiche", to: "/protokolle" },
  { title: "Interne Nachrichten öffnen", description: "Zum internen Posteingang und Chat wechseln.", group: "Weitere Bereiche", to: "/nachrichten" },
  { title: "Termine verwalten", description: "Auf dem Brett Termine ansehen und mit Redaktionsrechten bearbeiten.", group: "Weitere Bereiche", to: "/" },
  { title: "Ratsmitglieder verwalten", description: "Die Mitgliederkarte auf dem Brett öffnen und bearbeiten.", group: "Weitere Bereiche", to: "/" },
  { title: "Umfrage erstellen", description: "Den vorhandenen Umfrage-Editor auf dem Brett öffnen.", group: "Weitere Bereiche", to: "/" },
  { title: "Umfrage prüfen", description: "Eingebettete Umfragen und deren Darstellung aufrufen.", group: "Weitere Bereiche", to: "/" },
  { title: "Öffentliches Brett ansehen", description: "Zur Startseite wechseln und die aktuelle Brettansicht prüfen.", group: "Weitere Bereiche", to: "/" },
];

const icons = [Users, Search, CheckCircle2, UserCheck, Pencil, KeyRound, Lock, Unlock, Trash2, ShieldCheck, Settings2, ShieldCheck, UserPlus, FileText, Star, Trash2, Pencil, Pencil, MessageSquare, UserCheck, Lock, Inbox, ClipboardList, Pencil, MessageSquare, CalendarDays, Users, PlusCircle, Activity, ArrowUpRight];

export function AdminToolsPanel({ onNavigateTab, isPrimaryAdmin }: {
  onNavigateTab: (tab: AdminTab) => void;
  isPrimaryAdmin: boolean;
}) {
  const fetchUsers = useServerFn(listUsers);
  const queryClient = useQueryClient();
  const board = useQuery(boardQuery);
  const users = useQuery({ queryKey: ["admin-users"], queryFn: () => fetchUsers() });
  const [query, setQuery] = useState("");
  const term = query.trim().toLocaleLowerCase("de");
  const filtered = useMemo(() => actions.filter((item) =>
    (!item.primaryOnly || isPrimaryAdmin) &&
    (!term || [item.title, item.description, item.group].some((value) => value.toLocaleLowerCase("de").includes(term)))
  ), [term, isPrimaryAdmin]);

  const metrics = [
    { label: "Benutzerkonten", value: users.data?.length, icon: Users },
    { label: "Beiträge am Brett", value: board.data?.posts.length, icon: FileText },
    { label: "Termine im Zeitfenster", value: board.data?.events.length, icon: CalendarDays },
    { label: "Ratsmitglieder", value: board.data?.members.length, icon: ShieldCheck },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold">Verwaltungszentrale</h2>
          <p className="mt-1 text-sm text-ink-soft">30 direkte Einstiege in vorhandene Verwaltungsfunktionen.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1"><Activity className="size-3" /> Live-Übersicht</Badge>
          <Button type="button" size="sm" variant="outline" onClick={() => {
            void queryClient.invalidateQueries({ queryKey: ["board"] });
            void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
          }}><RefreshCw className="size-4" /> Aktualisieren</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return <article key={metric.label} className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between text-ink-soft"><span className="text-sm">{metric.label}</span><Icon className="size-4" /></div>
            <p className="mt-2 text-3xl font-extrabold tabular-nums">{metric.value === undefined ? "…" : metric.value}</p>
          </article>;
        })}
      </div>

      {(users.error || board.error) && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
        Die Live-Übersicht konnte nicht vollständig geladen werden. Öffne den jeweiligen Verwaltungsbereich, um den Fehler genauer zu sehen.
      </p>}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Eine der 30 Funktionen suchen …" className="pl-9" />
      </div>

      <div className="space-y-5">
        {["Konten", "Beiträge", "Einstellungen", "Weitere Bereiche"].map((group) => {
          const groupActions = filtered.filter((item) => item.group === group);
          if (!groupActions.length) return null;
          return <section key={group} className="space-y-2">
            <h3 className="text-sm font-bold text-ink-soft">{group} <span className="font-normal">({groupActions.length})</span></h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {groupActions.map((item) => {
                const index = actions.indexOf(item);
                const Icon = icons[index];
                const content = <><span className="rounded-lg bg-secondary p-2 text-ink"><Icon className="size-4" /></span><span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-bold">{item.title}<ArrowUpRight className="size-3 opacity-50" /></span><span className="mt-1 block text-xs text-ink-soft">{item.description}</span></span></>;
                const className = "flex min-h-[76px] items-start gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
                return item.tab
                  ? <button key={item.title} type="button" onClick={() => onNavigateTab(item.tab!)} className={className}>{content}</button>
                  : <Link key={item.title} to={item.to!} className={className}>{content}</Link>;
              })}
            </div>
          </section>;
        })}
      </div>

      <div className="rounded-xl border bg-secondary/60 p-4 text-sm">
        <p className="font-bold">Sicherheit und Funktionsumfang</p>
        <p className="mt-1 text-ink-soft">Die 30 Kacheln öffnen vorhandene Funktionen; sie umgehen keine Rechteprüfung. Änderungen an Konten, Adminrechten und Beiträgen werden weiterhin durch die vorhandenen Serverfunktionen und Datenbankregeln geschützt. Es werden keine neuen Datenbanktabellen angelegt.</p>
      </div>
    </section>
  );
}
