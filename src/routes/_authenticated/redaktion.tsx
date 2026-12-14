import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, CalendarDays, Users, ClipboardList, FileText, Search, RefreshCw,
  Printer, Copy, Download, ExternalLink, CheckCircle2, Clock, ListChecks,
  MessageSquareText, FileSpreadsheet, BookOpen, Eye, Filter, Pin, Megaphone,
  Pencil, CalendarPlus, ClipboardCheck, ShieldCheck, Lightbulb, Archive,
  CircleHelp, LayoutDashboard, Bell, Hash, Type, FileJson, ListTodo,
  CalendarCheck, UserRoundCheck, ScrollText, Sparkles, RotateCcw, Share2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { boardQuery } from "@/lib/board";
import { NoAccess } from "@/components/board/NoAccess";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/redaktion")({
  head: () => ({ meta: [
    { title: "Redaktionsbereich · LPR Friedensschule" },
    { name: "description", content: "Eigenständiger Arbeitsbereich für die Redaktion des LPR." },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: EditorialPage,
});

type Tool = { title: string; detail: string; group: string; icon: LucideIcon; run: () => void };
const saveFile = (name: string, value: string, type: string) => {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
};
const copyText = async (value: string, label: string) => {
  try { await navigator.clipboard.writeText(value); toast.success(label); }
  catch { toast.error("Kopieren ist in diesem Browser nicht verfügbar."); }
};
const jump = (id: string) => { window.location.assign("/#" + id); };

function EditorialPage() {
  const { canEdit, ready, features, signOut } = useAuth();
  const { data, isLoading, error, refetch } = useQuery(boardQuery);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("Alle");
  const [compact, setCompact] = useState(false);
  if (!ready) return null;
  if (!canEdit) return <NoAccess />;

  const posts = data?.posts ?? [];
  const events = data?.events ?? [];
  const members = data?.members ?? [];
  const upcoming = events.filter(e => new Date(e.starts_at).getTime() >= Date.now()).sort((a,b) => a.starts_at.localeCompare(b.starts_at));
  const eventText = upcoming.map(e => `${new Date(e.starts_at).toLocaleString("de-DE")} · ${e.title}${e.location ? " · " + e.location : ""}`).join("\n");
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//LPR Friedensschule//Redaktion//DE",...upcoming.flatMap(e => {
    const start = new Date(e.starts_at), end = new Date(start.getTime()+3600000);
    const stamp = (d: Date) => d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    const clean = (s: string) => s.replace(/\\/g,"\\\\").replace(/,/g,"\\,").replace(/;/g,"\\;").replace(/\n/g,"\\n");
    return ["BEGIN:VEVENT",`UID:${e.id}@lpr-fsos`,`DTSTART:${stamp(start)}`,`DTEND:${stamp(end)}`,`SUMMARY:${clean(e.title)}`,...(e.location ? [`LOCATION:${clean(e.location)}`] : []),"END:VEVENT"];
  }),"END:VCALENDAR"].join("\r\n");

  const checklist = "REDAKTIONS-CHECKLISTE\n1. Sind Datum, Uhrzeit und Ort korrekt?\n2. Ist die Information für die Schulgemeinschaft relevant?\n3. Sind Namen und personenbezogene Angaben wirklich erforderlich?\n4. Liegen erforderliche Einwilligungen/Freigaben für Fotos oder Zitate vor?\n5. Ist der Text verständlich, sachlich und barrierearm?\n6. Wurde die Veröffentlichung von einer berechtigten Person geprüft?\n7. Gibt es ein Ablauf- oder Löschdatum?";
  const tools: Tool[] = [
    {title:"Termine bearbeiten",detail:"Zum Terminbereich auf dem Brett springen.",group:"Redaktion",icon:CalendarDays,run:()=>jump("lpr-events")},
    {title:"Ratsliste bearbeiten",detail:"Zur Mitgliederkarte springen.",group:"Redaktion",icon:Users,run:()=>jump("lpr-council")},
    {title:"Protokolle öffnen",detail:"Sitzungsprotokolle aufrufen und bearbeiten.",group:"Redaktion",icon:ClipboardList,run:()=>window.location.assign("/protokolle")},
    {title:"Brett-Vorschau öffnen",detail:"Öffentliche Brettansicht in neuem Tab ansehen.",group:"Redaktion",icon:Eye,run:()=>window.open("/","_blank","noopener,noreferrer")},
    {title:"Brett neu laden",detail:"Aktuelle Inhalte erneut abrufen.",group:"Redaktion",icon:RefreshCw,run:()=>{void refetch();void qc.invalidateQueries({queryKey:["board"]});toast.success("Inhalte werden aktualisiert.");}},
    {title:"Druckansicht",detail:"Druckdialog für die aktuelle Redaktionsseite öffnen.",group:"Redaktion",icon:Printer,run:()=>window.print()},
    {title:"Redaktions-Checkliste kopieren",detail:"Prüfpunkte vor einer Veröffentlichung kopieren.",group:"Qualität",icon:ClipboardCheck,run:()=>void copyText(checklist,"Checkliste kopiert.")},
    {title:"Checkliste als TXT speichern",detail:"Checkliste als lokale Textdatei speichern.",group:"Qualität",icon:Download,run:()=>saveFile("lpr-redaktions-checkliste.txt",checklist,"text/plain;charset=utf-8")},
    {title:"Textbaustein: Ankündigung",detail:"Neutralen Ankündigungsentwurf kopieren.",group:"Textwerkstatt",icon:Megaphone,run:()=>void copyText("ANKÜNDIGUNG\nWas passiert? [kurze Beschreibung]\nWann? [Datum und Uhrzeit]\nWo? [Ort]\nWer kann teilnehmen? [Zielgruppe]\nWeitere Informationen: [Kontakt oder Link]","Textbaustein kopiert.")},
    {title:"Textbaustein: Termin",detail:"Einheitliche Terminvorlage kopieren.",group:"Textwerkstatt",icon:CalendarPlus,run:()=>void copyText("TERMIN\nTitel: [Titel]\nDatum: [TT.MM.JJJJ]\nUhrzeit: [Beginn–Ende]\nOrt: [Ort]\nHinweise: [nur notwendige Informationen]","Terminvorlage kopiert.")},
    {title:"Textbaustein: Ergebnis",detail:"Vorlage für eine sachliche Ergebnis-Mitteilung kopieren.",group:"Textwerkstatt",icon:CheckCircle2,run:()=>void copyText("ERGEBNIS\nThema: [Thema]\nErgebnis/Beschluss: [sachliche Zusammenfassung]\nNächster Schritt: [Aufgabe und Termin]","Ergebnisvorlage kopiert.")},
    {title:"Textbaustein: Gesuch",detail:"Vorlage für eine Suche oder Anfrage kopieren.",group:"Textwerkstatt",icon:Search,run:()=>void copyText("GESUCHT\nWir suchen: [was?]\nWofür: [Zweck]\nBis wann: [Datum]\nRückmeldung an: [offizieller Kontaktweg]","Gesuchvorlage kopiert.")},
    {title:"Textbaustein: Korrektur",detail:"Vorlage für eine transparente Berichtigung kopieren.",group:"Textwerkstatt",icon:Pencil,run:()=>void copyText("KORREKTUR\nIn unserem Beitrag vom [Datum] war folgende Angabe nicht korrekt: [Angabe]. Richtig ist: [Korrektur]. Vielen Dank für den Hinweis.","Korrekturvorlage kopiert.")},
    {title:"Textlänge prüfen",detail:"Zeichenzahl eines eingefügten Textes anzeigen.",group:"Textwerkstatt",icon:Type,run:()=>{const s=window.prompt("Text zur Prüfung einfügen:");if(s!==null)toast.info(`${s.length} Zeichen · ${s.trim().split(/\s+/).filter(Boolean).length} Wörter`);}},
    {title:"Text in Groß-/Kleinschreibung",detail:"Textbaustein in normale Schreibweise umwandeln.",group:"Textwerkstatt",icon:Type,run:()=>{const s=window.prompt("Text einfügen:");if(s!==null)void copyText(s.trim().replace(/\s+/g," "),"Bereinigter Text kopiert.")}},
    {title:"Nächste Termine kopieren",detail:"Kommende Termine ohne zusätzliche Kontodaten kopieren.",group:"Daten & Export",icon:CalendarCheck,run:()=>void copyText(eventText||"Keine kommenden Termine.","Terminliste kopiert.")},
    {title:"Kalenderdatei herunterladen",detail:"Kommende Termine als .ics exportieren.",group:"Daten & Export",icon:CalendarDays,run:()=>saveFile("lpr-termine.ics",ics,"text/calendar;charset=utf-8")},
    {title:"Terminliste als CSV",detail:"Titel, Zeitpunkt und Ort der Termine exportieren.",group:"Daten & Export",icon:FileSpreadsheet,run:()=>saveFile("lpr-termine.csv",["Titel;Beginn;Ort",...upcoming.map(e=>[`"${e.title.replace(/"/g,'""')}"`,new Date(e.starts_at).toLocaleString("de-DE"),`"${(e.location||"").replace(/"/g,'""')}"`].join(";"))].join("\n"),"text/csv;charset=utf-8")},
    {title:"Redaktionsübersicht als JSON",detail:"Board-Inhalte für interne Weiterarbeit exportieren; Datei vertraulich behandeln.",group:"Daten & Export",icon:FileJson,run:()=>saveFile("lpr-redaktionsdaten.json",JSON.stringify({exportedAt:new Date().toISOString(),posts:posts.map(p=>({title:p.title,category:p.category,pinned:p.pinned})),events,membersCount:members.length},null,2),"application/json")},
    {title:"Beitragstitel kopieren",detail:"Nur Überschriften veröffentlichter Beiträge kopieren.",group:"Daten & Export",icon:FileText,run:()=>void copyText(posts.map(p=>p.title).join("\n")||"Keine Beiträge.","Überschriften kopiert.")},
    {title:"Beiträge als CSV",detail:"Titel und Kategorie exportieren, ohne Autor- oder Kontodaten.",group:"Daten & Export",icon:FileSpreadsheet,run:()=>saveFile("lpr-beitragstitel.csv",["Titel;Kategorie;Angepinnt",...posts.map(p=>[`"${p.title.replace(/"/g,'""')}"`,p.category,p.pinned?"Ja":"Nein"].join(";"))].join("\n"),"text/csv;charset=utf-8")},
    {title:"Anzahl Beiträge",detail:"Aktuell geladene Beiträge zählen.",group:"Kontrolle",icon:Hash,run:()=>toast.info(`${posts.length} Beiträge geladen.`)},
    {title:"Anzahl Termine",detail:"Alle und kommende Termine zählen.",group:"Kontrolle",icon:Clock,run:()=>toast.info(`${events.length} Termine insgesamt · ${upcoming.length} kommende Termine.`)},
    {title:"Anzahl Ratsmitglieder",detail:"Nur die Gesamtzahl anzeigen, keine Namensliste exportieren.",group:"Kontrolle",icon:UserRoundCheck,run:()=>toast.info(`${members.length} Ratsmitglieder eingetragen.`)},
    {title:"Angepinnte Beiträge zählen",detail:"Angepinnte Beiträge zählen.",group:"Kontrolle",icon:Pin,run:()=>toast.info(`${posts.filter(p=>p.pinned).length} Beiträge sind angepinnt.`)},
    {title:"Kategorien prüfen",detail:"Verteilung der Beiträge nach Kategorie anzeigen.",group:"Kontrolle",icon:Filter,run:()=>toast.info(["info","aktion","ergebnis","gesucht"].map(c=>`${c}: ${posts.filter(p=>p.category===c).length}`).join(" · "))},
    {title:"Nächsten Termin anzeigen",detail:"Den zeitlich nächsten Termin anzeigen.",group:"Kontrolle",icon:Bell,run:()=>toast.info(upcoming[0]?`${upcoming[0].title} · ${new Date(upcoming[0].starts_at).toLocaleString("de-DE")}`:"Keine kommenden Termine.")},
    {title:"Redaktionsstatus",detail:"Prüfen, ob Inhalte geladen wurden.",group:"Kontrolle",icon:Activity,run:()=>toast.info(error?"Daten konnten nicht vollständig geladen werden.":isLoading?"Daten werden geladen.":"Board-Daten erfolgreich geladen.")},
    {title:"Veröffentlichungsprüfung",detail:"Checkliste vor Veröffentlichung öffnen.",group:"Qualität",icon:ShieldCheck,run:()=>void copyText(checklist,"Prüfliste bereit.")},
    {title:"Datenschutz-Kurzprüfung",detail:"Datensparsame Redaktion unterstützen.",group:"Qualität",icon:ShieldCheck,run:()=>void copyText("DATENSCHUTZ-CHECK\n• Keine privaten Telefonnummern/Adressen veröffentlichen.\n• Namen nur nennen, wenn schulisch erforderlich und freigegeben.\n• Keine sensiblen Angaben zu Schüler:innen.\n• Fotos/Zitate nur mit erforderlicher Freigabe.\n• Veraltete Inhalte und Exporte fristgerecht löschen.","Datenschutz-Check kopiert.")},
    {title:"Barrierefreiheits-Check",detail:"Kurze Prüfung für verständliche Beiträge kopieren.",group:"Qualität",icon:BookOpen,run:()=>void copyText("BARRIEREFREIHEITS-CHECK\n• Aussagekräftige Überschrift\n• Kurze Sätze und klare Sprache\n• Abkürzungen erklären\n• Wichtige Informationen nicht nur über Farben vermitteln\n• Links verständlich benennen","Check kopiert.")},
    {title:"Aufgabenliste vorbereiten",detail:"Vorlage für die nächste Redaktionssitzung kopieren.",group:"Planung",icon:ListTodo,run:()=>void copyText("REDAKTIONSAUFGABEN\n[ ] Thema / Beitrag:\n[ ] Verantwortliche Redaktion:\n[ ] Prüftermin:\n[ ] Veröffentlichung am:\n[ ] Ablauf-/Löschdatum:","Aufgabenliste kopiert.")},
    {title:"Sitzungsagenda vorbereiten",detail:"Agenda für die Redaktionsrunde kopieren.",group:"Planung",icon:ScrollText,run:()=>void copyText("REDAKTIONSRUNDE\n1. Rückblick auf Veröffentlichungen\n2. Neue Termine und Ankündigungen\n3. Texte zur Prüfung\n4. Datenschutz- und Freigabefragen\n5. Aufgaben, Zuständigkeiten und Fristen","Agenda kopiert.")},
    {title:"Protokoll neu anlegen",detail:"Neues LPR-Sitzungsprotokoll öffnen.",group:"Planung",icon:ClipboardList,run:()=>window.location.assign("/protokolle")},
    {title:"Ideen-Kasten ansehen",detail:"Zum Rückmeldungsbereich springen.",group:"Redaktion",icon:Lightbulb,run:()=>jump("lpr-ideas")},
    {title:"Brett-Link kopieren",detail:"Adresse der Startseite kopieren.",group:"Teilen",icon:Copy,run:()=>void copyText(window.location.origin+"/","Brett-Link kopiert.")},
    {title:"Redaktionsbereich teilen",detail:"Link zu dieser Seite kopieren.",group:"Teilen",icon:Share2,run:()=>void copyText(window.location.href,"Link zum Redaktionsbereich kopiert.")},
    {title:"Werkzeuge kompakt anzeigen",detail:"Zwischen normaler und kompakter Kachelansicht wechseln.",group:"Ansicht",icon:LayoutDashboard,run:()=>setCompact(v=>!v)},
    {title:"Hilfetext anzeigen",detail:"Hinweis zu Redaktionsrechten und Zuständigkeit anzeigen.",group:"Ansicht",icon:CircleHelp,run:()=>toast.info("Redaktionsrechte erlauben je nach Freigabe Termine, Ratsliste und Protokolle zu bearbeiten. Admin- und Kontoverwaltung bleiben Admins vorbehalten.")},
    {title:"Datenstatus aktualisieren",detail:"Board-Abfrage und zugehörige Ansichten aktualisieren.",group:"Ansicht",icon:RotateCcw,run:()=>{void qc.invalidateQueries({queryKey:["board"]});void refetch();toast.success("Aktualisierung gestartet.")}},
    {title:"Arbeitsnotiz erstellen",detail:"Eine kurze interne Notiz zum Kopieren erfassen.",group:"Textwerkstatt",icon:MessageSquareText,run:()=>{const s=window.prompt("Interne Arbeitsnotiz (keine sensiblen Schülerdaten):");if(s?.trim())void copyText(s.trim(),"Arbeitsnotiz kopiert.")}},
    {title:"Archivierungs-Check",detail:"Prüfpunkte für veraltete Inhalte kopieren.",group:"Qualität",icon:Archive,run:()=>void copyText("ARCHIV-CHECK\n• Ist der Beitrag noch aktuell?\n• Gibt es ein Ablaufdatum?\n• Muss die Information erhalten bleiben?\n• Sind personenbezogene Angaben noch erforderlich?\n• Löschung/Archivierung nach schulischer Regelung dokumentieren.","Archiv-Check kopiert.")},
    {title:"Redaktionsideen sammeln",detail:"Vorlage für Themenvorschläge kopieren.",group:"Planung",icon:Sparkles,run:()=>void copyText("THEMENVORSCHLAG\nThema:\nWarum ist es für die Schulgemeinschaft relevant?\nGewünschter Zeitpunkt:\nBenötigte Freigabe/Quelle:","Vorlage kopiert.")},
  ];

  const groups = ["Redaktion","Textwerkstatt","Daten & Export","Kontrolle","Qualität","Planung","Teilen","Ansicht"];
  const visible = useMemo(()=>tools.filter(t=>(group==="Alle"||t.group===group)&&(!search||[t.title,t.detail,t.group].some(v=>v.toLocaleLowerCase("de").includes(search.toLocaleLowerCase("de"))))),[tools,group,search]);
  return <main className="mx-auto min-h-screen max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-3"><img src="/app-logo.png" alt="LPR" className="size-11 rounded-full object-contain"/><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Friedensschule Osnabrück</p><p className="text-xl font-extrabold">Redaktionsbereich</p></div></div>
      <Button variant="outline" size="sm" onClick={()=>void signOut()}>Abmelden</Button>
    </header>
    <section className="mt-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4"/> Zum Schwarzen Brett</Link><h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Redaktionswerkzeuge</h1><p className="mt-1 text-sm text-muted-foreground">40 Werkzeuge für Planung, Prüfung und Pflege der LPR-Inhalte.</p></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={()=>void refetch()}><RefreshCw className="mr-1 size-4"/> Aktualisieren</Button><Button variant="outline" size="sm" onClick={()=>window.print()}><Printer className="mr-1 size-4"/> Drucken</Button></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-muted p-3"><p className="text-xs text-muted-foreground">Beiträge</p><p className="text-2xl font-bold">{isLoading?"…":posts.length}</p></div><div className="rounded-xl bg-muted p-3"><p className="text-xs text-muted-foreground">Kommende Termine</p><p className="text-2xl font-bold">{isLoading?"…":upcoming.length}</p></div><div className="rounded-xl bg-muted p-3"><p className="text-xs text-muted-foreground">Redaktionsrechte</p><p className="text-sm font-bold text-emerald-700">Aktiv · berechtigt</p></div></div>
      {error&&<p role="alert" className="mt-3 text-sm text-destructive">Board-Daten konnten nicht geladen werden.</p>}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Funktion suchen…" className="pl-9"/></div><select value={group} onChange={e=>setGroup(e.target.value)} className="rounded-md border bg-background px-3 py-2 text-sm"><option>Alle</option>{groups.map(g=><option key={g}>{g}</option>)}</select></div>
      <div className={compact?"mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4":"mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
        {visible.map((tool,i)=>{const Icon=tool.icon;return <button key={tool.title} type="button" onClick={tool.run} className="flex min-h-24 items-start gap-3 rounded-xl border bg-background p-3 text-left transition hover:border-primary/50 hover:bg-accent"><span className="rounded-lg bg-primary/10 p-2 text-primary"><Icon className="size-4"/></span><span className="min-w-0"><span className="block text-sm font-bold">{tool.title}</span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{tool.detail}</span></span></button>;})}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{visible.length} von 40 Werkzeugen angezeigt. Exporte können schulische Informationen enthalten und müssen entsprechend geschützt und nach den schulischen Fristen gelöscht werden.</p>
    </section>
    <p className="mt-4 rounded-xl border bg-card p-4 text-xs leading-relaxed text-muted-foreground">Datenschutz: Der Redaktionsbereich ist nicht öffentlich indexiert und erfordert die bestehende Redaktionsberechtigung. Die Tools exportieren nur ausgewählte redaktionelle Daten; es gibt keine Admin-Kontoverwaltung und keinen Zugriff auf private Postfächer. Die schulische Freigabe und Prüfung der DSGVO-Anforderungen bleibt erforderlich.</p>
  </main>;
}
