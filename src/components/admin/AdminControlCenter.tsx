import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Activity, ClipboardCopy, Database, FileJson, FileSpreadsheet,
  FileText, Inbox, RefreshCw, ShieldCheck, Users, CalendarDays, MessageSquare,
  Settings, ClipboardList, Lightbulb, Printer, ExternalLink, UserCheck,
  UserX, LockKeyhole, BarChart3, Clock, Download, Copy, CheckCircle2,
} from "lucide-react";
import { boardQuery } from "@/lib/board";
import { listUsers } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";

function csv(rows: Record<string, unknown>[]) {
  if (!rows.length) return "";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const cell = (value: unknown) => {
    const raw = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return '"' + raw.replace(/"/g, '""') + '"';
  };
  return [headers.map(cell).join(";"), ...rows.map((row) => headers.map((key) => cell(row[key])).join(";"))].join("\r\n");
}
function download(name: string, value: string, type: string) {
  const blob = new Blob(["\uFEFF", value], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
function copy(value: string, success: string) {
  void navigator.clipboard.writeText(value).then(() => toast.success(success)).catch(() => toast.error("Kopieren nicht verfügbar."));
}

export function AdminControlCenter({ onNavigate }: { onNavigate: (tab: "users" | "new" | "posts" | "settings") => void }) {
  const qc = useQueryClient();
  const fetchUsers = useServerFn(listUsers);
  const board = useQuery(boardQuery);
  const users = useQuery({ queryKey: ["admin-users"], queryFn: () => fetchUsers() });
  const posts = board.data?.posts ?? [];
  const events = board.data?.events ?? [];
  const members = board.data?.members ?? [];
  const accounts = users.data ?? [];
  const summary = useMemo(() => [
    `Konten: ${accounts.length}`,
    `Freigegeben: ${accounts.filter((u) => u.approved).length}`,
    `Warten auf Freigabe: ${accounts.filter((u) => !u.approved).length}`,
    `Gesperrt: ${accounts.filter((u) => u.banned).length}`,
    `Admins: ${accounts.filter((u) => u.isAdmin).length}`,
    `Beiträge: ${posts.length}`,
    `Termine: ${events.length}`,
    `Ratsmitglieder: ${members.length}`,
  ].join("\n"), [accounts, posts, events, members]);
  const userRows = accounts.map(({ id, username, displayName, createdAt, lastSignInAt, approved, isAdmin, isEditor, banned }) => ({ id, username, displayName, createdAt, lastSignInAt, approved, isAdmin, isEditor, banned }));
  const postRows = posts.map((p) => ({ id: p.id, title: p.title, category: p.category, author: p.author_name, created_at: p.created_at, pinned: p.pinned }));
  const eventRows = events.map((e) => ({ id: e.id, title: e.title, starts_at: e.starts_at, location: e.location }));
  const memberRows = members.map((m) => ({ ...m }));
  const snapshot = { exportedAt: new Date().toISOString(), counts: { users: accounts.length, posts: posts.length, events: events.length, members: members.length }, users: userRows, posts: postRows, events: eventRows, members: memberRows, settings: board.data?.settings };
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["board"] });
    void qc.invalidateQueries({ queryKey: ["admin-users"] });
    toast.success("Admin-Daten werden aktualisiert.");
  };
  const tools = [
    { label: "Konten verwalten", icon: Users, run: () => onNavigate("users") },
    { label: "Neues Konto anlegen", icon: UserCheck, run: () => onNavigate("new") },
    { label: "Beiträge verwalten", icon: FileText, run: () => onNavigate("posts") },
    { label: "Bretteinstellungen", icon: Settings, run: () => onNavigate("settings") },
    { label: "Kummerkasten öffnen", icon: Lightbulb, run: () => { window.location.href = "/kasten"; } },
    { label: "Protokolle öffnen", icon: ClipboardList, run: () => { window.location.href = "/protokolle"; } },
    { label: "Nachrichten öffnen", icon: Inbox, run: () => { window.location.href = "/nachrichten"; } },
    { label: "Datenschutz-Hinweise öffnen", icon: ExternalLink, run: () => { document.getElementById("privacy-title")?.scrollIntoView({ behavior: "smooth" }); } },
    { label: "Daten neu laden", icon: RefreshCw, run: refresh },
    { label: "Konten als CSV exportieren", icon: FileSpreadsheet, run: () => download("lpr-konten.csv", csv(userRows), "text/csv;charset=utf-8") },
    { label: "Beiträge als CSV exportieren", icon: FileSpreadsheet, run: () => download("lpr-beitraege.csv", csv(postRows), "text/csv;charset=utf-8") },
    { label: "Termine als CSV exportieren", icon: CalendarDays, run: () => download("lpr-termine.csv", csv(eventRows), "text/csv;charset=utf-8") },
    { label: "Ratsliste als CSV exportieren", icon: Users, run: () => download("lpr-ratsliste.csv", csv(memberRows), "text/csv;charset=utf-8") },
    { label: "Gesamtsicherung als JSON", icon: FileJson, run: () => download("lpr-dashboard-export.json", JSON.stringify(snapshot, null, 2), "application/json") },
    { label: "Kurzbericht herunterladen", icon: Download, run: () => download("lpr-admin-bericht.txt", summary, "text/plain;charset=utf-8") },
    { label: "Übersicht kopieren", icon: ClipboardCopy, run: () => copy(summary, "Übersicht kopiert.") },
    { label: "Kontonamen kopieren", icon: Copy, run: () => copy(accounts.map((u) => `${u.displayName} (@${u.username})`).join("\n"), "Kontenliste kopiert.") },
    { label: "Beitragstitel kopieren", icon: Copy, run: () => copy(posts.map((p) => p.title).join("\n"), "Beitragstitel kopiert.") },
    { label: "Anzahl freigegebener Konten", icon: CheckCircle2, run: () => toast.info(`${accounts.filter((u) => u.approved).length} Konten sind freigegeben.`) },
    { label: "Ausstehende Freigaben anzeigen", icon: Clock, run: () => { onNavigate("users"); toast.info(`${accounts.filter((u) => !u.approved).length} Freigaben warten.`); } },
    { label: "Gesperrte Konten anzeigen", icon: UserX, run: () => { onNavigate("users"); toast.info(`${accounts.filter((u) => u.banned).length} Konten sind gesperrt.`); } },
    { label: "Admin-Konten anzeigen", icon: ShieldCheck, run: () => { onNavigate("users"); toast.info(`${accounts.filter((u) => u.isAdmin).length} Admin-Konten.`); } },
    { label: "Angepinnte Beiträge zählen", icon: Activity, run: () => toast.info(`${posts.filter((p) => p.pinned).length} Beiträge sind angepinnt.`) },
    { label: "Kommende Termine zählen", icon: CalendarDays, run: () => toast.info(`${events.filter((e) => new Date(e.starts_at).getTime() >= Date.now()).length} Termine stehen noch bevor.`) },
    { label: "Datenbestand prüfen", icon: Database, run: () => toast.info(`Geladen: ${accounts.length} Konten, ${posts.length} Beiträge, ${events.length} Termine.`) },
    { label: "Sicherheitsregeln anzeigen", icon: LockKeyhole, run: () => toast.info("Admin-Serveraktionen prüfen die Rolle serverseitig. Hauptadminrechte bleiben geschützt.") },
    { label: "Private Nachrichten-Hinweis", icon: MessageSquare, run: () => toast.info("Private Postfachinhalte sind nur für Absender und Empfänger sichtbar. Der Admin-Link öffnet dein eigenes Postfach.") },
    { label: "Druckansicht", icon: Printer, run: () => window.print() },
    { label: "Statistik anzeigen", icon: BarChart3, run: () => toast.info(summary) },
    { label: "Export-Zeitpunkt kopieren", icon: Copy, run: () => copy(new Date().toLocaleString("de-DE"), "Zeitpunkt kopiert.") },
  ];
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-xl font-extrabold">Admin-Kontrollzentrum</h2><p className="text-sm text-muted-foreground">30 zusätzliche Verwaltungs-, Prüf- und Exportfunktionen.</p></div>
        <Button type="button" variant="outline" onClick={refresh}><RefreshCw className="mr-2 size-4" /> Aktualisieren</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Konten", accounts.length], ["Beiträge", posts.length], ["Termine", events.length], ["Ratsmitglieder", members.length]].map(([label, value]) => <div key={label} className="rounded-lg border bg-card p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-2xl font-bold">{value}</p></div>)}
      </div>
      {(board.isLoading || users.isLoading) && <p className="text-sm text-muted-foreground">Lade Verwaltungsdaten …</p>}
      {(board.error || users.error) && <p className="text-sm text-destructive">Daten konnten nicht vollständig geladen werden. Aktualisiere die Übersicht.</p>}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool, i) => { const Icon = tool.icon; return <button key={tool.label} type="button" onClick={tool.run} disabled={board.isLoading || users.isLoading} className="flex min-h-12 items-center gap-2 rounded-lg border bg-background px-3 py-2 text-left text-sm font-semibold hover:bg-accent disabled:opacity-50"><Icon className="size-4 shrink-0 text-primary" /><span>{i + 1}. {tool.label}</span></button>; })}
      </div>
      <p className="text-xs text-muted-foreground">Nachrichten: Der Nachrichtenbereich zeigt weiterhin nur Inhalte, für die du selbst berechtigt bist. Kein heimlicher Zugriff auf private Postfächer. Exporte enthalten personenbezogene Kontodaten – sicher speichern und nicht öffentlich teilen.</p>
    </section>
  );
}
