import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import {
  ListFilter, Info, Zap, Trophy, Search, Plus, ListChecks, CalendarDays,
  Users, Lightbulb, MessageCircle, ClipboardList, RefreshCw, Copy, Share2,
  Printer, ArrowUp, ArrowDown, X, CalendarPlus, FileDown, Pin, FileText,
  Clock, BookOpen, Eye, EyeOff, ExternalLink, Smartphone, Bookmark, CircleHelp,
} from "lucide-react";
import type { BoardEvent, Post, Category } from "@/lib/board";
import { Button } from "@/components/ui/button";

type Filter = "alle" | Category;
type Props = {
  posts: Post[];
  events: BoardEvent[];
  onFilter: (filter: Filter) => void;
  onNewPost: () => void;
  onNewSurvey: () => void;
  canPost: boolean;
  canSurvey: boolean;
};
const scrollTo = (id: string) => {
  const node = document.getElementById(id);
  if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
  else toast.info("Der Bereich ist hier nicht eingeblendet.");
};
const copy = async (value: string, label: string) => {
  try { await navigator.clipboard.writeText(value); toast.success(label); }
  catch { toast.error("Kopieren ist in diesem Browser nicht verfügbar."); }
};
const download = (name: string, value: string, type: string) => {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const link = document.createElement("a");
  link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
};

export function MemberToolsPanel({ posts, events, onFilter, onNewPost, onNewSurvey, canPost, canSurvey }: Props) {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const upcoming = events.filter((event) => new Date(event.starts_at).getTime() >= Date.now());
  const url = window.location.href;
  const eventLines = upcoming.map((event) => `${new Date(event.starts_at).toLocaleString("de-DE")} – ${event.title}${event.location ? ` · ${event.location}` : ""}`).join("\n");
  const calendar = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LPR Friedensschule//DE",
    ...upcoming.flatMap((event) => {
      const start = new Date(event.starts_at);
      const end = new Date(start.getTime() + 3600000);
      const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const clean = (text: string) => text.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
      return ["BEGIN:VEVENT", `UID:${event.id}@lpr-fsos`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${clean(event.title)}`, ...(event.location ? [`LOCATION:${clean(event.location)}`] : []), "END:VEVENT"];
    }),
    "END:VCALENDAR",
  ].join("\r\n");
  const tools: { label: string; icon: LucideIcon; action: () => void; disabled?: boolean }[] = [
    ["Alle Beiträge", ListFilter, () => onFilter("alle")],
    ["Infos filtern", Info, () => onFilter("info")],
    ["Aktionen filtern", Zap, () => onFilter("aktion")],
    ["Ergebnisse filtern", Trophy, () => onFilter("ergebnis")],
    ["Gesuche filtern", Search, () => onFilter("gesucht")],
    ["Neuen Zettel schreiben", Plus, onNewPost, !canPost],
    ["Umfrage einbinden", ListChecks, onNewSurvey, !canSurvey],
    ["Zu den Terminen", CalendarDays, () => scrollTo("lpr-events")],
    ["Zur Ratsliste", Users, () => scrollTo("lpr-council")],
    ["Zum Ideen-Kasten", Lightbulb, () => scrollTo("lpr-ideas")],
    ["Nachrichten öffnen", MessageCircle, () => { window.location.href = "/nachrichten"; }],
    ["Protokolle öffnen", ClipboardList, () => { window.location.href = "/protokolle"; }],
    ["Brett aktualisieren", RefreshCw, () => window.location.reload()],
    ["Brett-Link kopieren", Copy, () => void copy(url, "Brett-Link kopiert.")],
    ["Brett teilen", Share2, () => { if (navigator.share) void navigator.share({ title: "LPR Schwarzes Brett", url }).catch(() => undefined); else void copy(url, "Link kopiert – jetzt teilen."); }],
    ["Brett drucken", Printer, () => window.print()],
    ["Zum Seitenanfang", ArrowUp, () => window.scrollTo({ top: 0, behavior: "smooth" })],
    ["Zum Seitenende", ArrowDown, () => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })],
    ["Filter zurücksetzen", X, () => onFilter("alle")],
    ["Text auf der Seite suchen", Search, () => { const term = window.prompt("Suchbegriff eingeben:"); if (term?.trim()) toast.info(window.find?.(term.trim()) ? "Treffer gefunden." : "Kein Treffer im sichtbaren Text."); }],
    ["Terminliste kopieren", CalendarPlus, () => void copy(eventLines || "Keine kommenden Termine.", "Terminliste kopiert.")],
    ["Kalenderdatei herunterladen", FileDown, () => download("lpr-termine.ics", calendar, "text/calendar;charset=utf-8")],
    ["Anzahl Beiträge anzeigen", FileText, () => toast.info(`${posts.length} Beiträge geladen.`)],
    ["Anzahl Termine anzeigen", Clock, () => toast.info(`${upcoming.length} kommende Termine geladen.`)],
    ["Beitragstitel kopieren", BookOpen, () => void copy(posts.map((post) => post.title).join("\n") || "Keine Beiträge.", "Beitragstitel kopiert.")],
    ["Kompakte Werkzeugansicht", EyeOff, () => setCompact((value) => !value)],
    ["Hinweis zu angepinnten Zetteln", Pin, () => toast.info("Angepinnte Beiträge stehen oberhalb der normalen Beiträge.")],
    ["Brett in neuem Tab öffnen", ExternalLink, () => window.open("/", "_blank", "noopener,noreferrer")],
    ["Mobilansicht-Hilfe", Smartphone, () => toast.info("Die Ansicht passt sich automatisch an Handy und Tablet an.")],
    ["Mitgliederbereich merken", Bookmark, () => { try { localStorage.setItem("lpr-member-tools-open", "1"); toast.success("Auf diesem Gerät vorgemerkt."); } catch { toast.error("Speichern nicht verfügbar."); } }],
    ["Hilfe und Rechte", CircleHelp, () => toast.info("Diese Werkzeuge verwenden Mitgliederrechte. Admin-Einstellungen bleiben geschützt.")],
  ];
  return (
    <section className="mt-8 rounded-xl border border-border bg-card/80 p-4 shadow-sm sm:p-5" aria-label="Mitgliederwerkzeuge">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-foreground">Mitgliederbereich</h2><p className="text-sm text-muted-foreground">30 Werkzeuge für Mitglieder – ohne Adminrechte.</p></div>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>{open ? "Einklappen" : "Alle 30 Funktionen anzeigen"}</Button>
      </div>
      {open && <div className={compact ? "mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" : "mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"}>
        {tools.map((tool, index) => { const Icon = tool.icon; return <button key={tool.label} type="button" disabled={Boolean(tool.disabled)} onClick={tool.action} className="flex min-h-12 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"><Icon className="size-4 shrink-0 text-primary" /><span>{index + 1}. {tool.label}</span></button>; })}
      </div>}
      <p className="mt-3 text-xs text-muted-foreground">Keine Funktion hier ändert Konten, Rollen oder Adminrechte.</p>
    </section>
  );
}
