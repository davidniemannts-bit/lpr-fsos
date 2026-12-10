import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, Plus, Printer, Trash2, UserX, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { boardQuery } from "@/lib/board";
import {
  PROTOCOL_ROLES,
  PROTOCOL_SELECT,
  addAbsent,
  addTopic,
  formatMeetingDate,
  parseProtocol,
  toggleTopic,
  type Protocol,
} from "@/lib/protocols";
import { BoardHeader } from "@/components/board/BoardHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/protokolle/$id")({
  head: () => ({
    meta: [
      { title: "Protokoll · LPR Friedensschule Osnabrück" },
      {
        name: "description",
        content: "Sitzungsprotokoll des Lernpartner:innenrats der Friedensschule Osnabrück.",
      },
      { property: "og:title", content: "Protokoll · LPR Friedensschule" },
      { property: "og:description", content: "Interner Bereich des Lernpartner:innenrats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProtocolPage,
});

const protocolQuery = (id: string) => ({
  queryKey: ["protocols", id],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("protocols")
      .select(PROTOCOL_SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? parseProtocol(data) : null;
  },
});

function ProtocolPage() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery(protocolQuery(id));

  return (
    <main className="protocol-page mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          html, body { background: #fff !important; color: #111 !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .protocol-page { max-width: none !important; padding: 0 !important; margin: 0 !important; }
          .protocol-board { margin: 0 !important; padding: 0 !important; border: 0 !important; box-shadow: none !important; background: #fff !important; }
          .protocol-content { margin-top: 0 !important; gap: 12px !important; }
          .protocol-content .note { break-inside: avoid; page-break-inside: avoid; box-shadow: none !important; transform: none !important; border: 1px solid #d5d5d0 !important; }
          .protocol-content .pin, .protocol-content .tape, .export-hide, .print\\:hidden { display: none !important; }
          .protocol-content input, .protocol-content textarea { border: 0 !important; box-shadow: none !important; outline: 0 !important; background: transparent !important; color: #111 !important; padding-left: 0 !important; }
          .protocol-content input { font: inherit !important; }
          .protocol-content textarea { resize: none !important; }
          .protocol-content .bg-note-paper, .protocol-content .bg-note-yellow, .protocol-content .bg-note-pink, .protocol-content .bg-note-green { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .protocol-content * { overflow-wrap: anywhere; }
        }
      `}</style>
      <div className="print:hidden">
        <BoardHeader />
      </div>
      <div className="board-frame protocol-board mt-5 px-4 pb-10 pt-8 sm:px-8 print:bg-none print:p-0">
        <Link
          to="/protokolle"
          className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold text-ink shadow-sm print:hidden"
        >
          <ArrowLeft className="size-4" /> Alle Protokolle
        </Link>
        {isLoading && <p className="mt-6 font-semibold text-ink">Wird geladen …</p>}
        {!isLoading && !data && (
          <p className="mt-6 rounded-md bg-note-paper p-6 text-center font-hand text-2xl text-ink">
            Dieses Protokoll gibt es nicht (mehr).
          </p>
        )}
        {data && <ProtocolEditor key={data.id} initial={data} />}
      </div>
    </main>
  );
}

type SaveState = "saved" | "dirty" | "saving" | "error";

function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function protocolSvg(protocol: Protocol) {
  const width = 1240;
  const margin = 72;
  const contentWidth = width - margin * 2;
  const elements: string[] = [];
  let y = 100;
  const text = (
    value: string,
    x: number,
    top: number,
    size = 28,
    weight = 400,
    color = "#20251f",
  ) => {
    const lines = (value || "–").split("\n").flatMap((line) => {
      const words = line.split(/\s+/);
      const result: string[] = [];
      let current = "";
      for (const word of words) {
        const next = current ? current + " " + word : word;
        if (next.length > 78 && current) {
          result.push(current);
          current = word;
        } else current = next;
      }
      result.push(current);
      return result;
    });
    lines.forEach((line, index) =>
      elements.push(
        '<text x="' +
          x +
          '" y="' +
          (top + index * (size * 1.45)) +
          '" font-family="Arial, sans-serif" font-size="' +
          size +
          '" font-weight="' +
          weight +
          '" fill="' +
          color +
          '">' +
          xmlEscape(line) +
          "</text>",
      ),
    );
    return lines.length * size * 1.45;
  };
  const panel = (title: string, color: string, rows: string[]) => {
    const start = y;
    y += 54;
    elements.push(
      '<rect x="' +
        margin +
        '" y="' +
        start +
        '" width="' +
        contentWidth +
        '" height="' +
        Math.max(
          150,
          rows.reduce((n, row) => n + Math.ceil(Math.max(1, row.length) / 78) * 42 + 18, 0) + 92,
        ) +
        '" rx="12" fill="' +
        color +
        '" />',
    );
    text(title, margin + 34, y + 8, 34, 700);
    y += 66;
    for (const row of rows) {
      y += text(row, margin + 38, y, 25, 400) + 12;
    }
    y = Math.max(y + 34, start + 180);
  };
  elements.push('<rect width="100%" height="100%" fill="#f7f7f2" />');
  text("LPR · FRIEDENSSCHULE OSNABRÜCK", margin, y, 20, 700, "#52604f");
  y += 58;
  y += text(protocol.title || "LPR-Sitzung", margin, y, 48, 700) + 12;
  text("Sitzung am " + formatMeetingDate(protocol.meeting_date), margin, y, 24, 400, "#59645a");
  y += 70;
  panel(
    "Rollen",
    "#f4e9b9",
    PROTOCOL_ROLES.map((role) => role.label + ": " + (protocol.roles[role.key] || "–")),
  );
  panel("Abwesende", "#f4dce0", [
    protocol.absent.length ? protocol.absent.join(", ") : "Keine eingetragen",
  ]);
  panel(
    "Themen",
    "#dcebd8",
    protocol.topics.length
      ? protocol.topics.map(
          (topic) =>
            (topic.done ? "✓ " : "○ ") +
            topic.text +
            (topic.done ? " (erledigt)" : " (offen)") +
            (topic.description ? "\n" + topic.description : ""),
        )
      : ["Noch keine Themen"],
  );
  panel("Notizen", "#ffffff", [protocol.notes || "Keine Notizen"]);
  const height = y + 60;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    " " +
    height +
    '">' +
    elements.join("") +
    "</svg>"
  );
}
function ProtocolEditor({ initial }: { initial: Protocol }) {
  const { features } = useAuth();
  const canEdit = features.protocols;
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: board } = useQuery(boardQuery);
  const memberNames = board?.members.map((m) => m.name) ?? [];

  const [p, setP] = useState<Protocol>(initial);
  const [status, setStatus] = useState<SaveState>("saved");
  const [exportingPng, setExportingPng] = useState(false);
  const pending = useRef<Protocol | null>(null);
  const first = useRef(true);

  async function save(v: Protocol) {
    setStatus("saving");
    const { error } = await supabase
      .from("protocols")
      .update({
        meeting_date: v.meeting_date,
        title: v.title,
        roles: v.roles,
        absent: v.absent,
        topics: v.topics,
        notes: v.notes,
      })
      .eq("id", v.id);
    if (error) {
      setStatus("error");
      toast.error("Speichern hat nicht geklappt", { description: error.message });
      return;
    }
    if (pending.current === v) pending.current = null;
    setStatus((s) => (s === "saving" ? "saved" : s));
    queryClient.setQueryData(["protocols", v.id], v);
    queryClient.invalidateQueries({ queryKey: ["protocols", "list"] });
  }

  // Automatisch speichern, kurz nachdem sich etwas geändert hat
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!canEdit) return;
    pending.current = p;
    setStatus("dirty");
    const t = setTimeout(() => save(p), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p]);

  // Beim Verlassen der Seite nichts verlieren
  useEffect(
    () => () => {
      if (pending.current) void save(pending.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const set = (patch: Partial<Protocol>) => setP((s) => ({ ...s, ...patch }));

  async function remove() {
    if (!confirm("Dieses Protokoll endgültig löschen?")) return;
    pending.current = null;
    const { error } = await supabase.from("protocols").delete().eq("id", p.id);
    if (error) {
      toast.error("Löschen hat nicht geklappt", { description: error.message });
      return;
    }
    toast.success("Protokoll gelöscht");
    await queryClient.invalidateQueries({ queryKey: ["protocols"] });
    navigate({ to: "/protokolle", replace: true });
  }

  const ro = !canEdit;
  const openTopics = p.topics.filter((t) => !t.done).length;

  return (
    <div className="protocol-content mt-6 space-y-8">
      <datalist id="lpr-members">
        {memberNames.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {/* Kopf */}
      <section className="note relative rounded-sm bg-note-paper px-5 pb-6 pt-8 text-ink sm:px-8">
        <span className="pin" aria-hidden />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-hand text-2xl text-pin">Protokoll</p>
            {ro ? (
              <h1 className="font-display text-3xl font-extrabold leading-tight">
                {p.title || "LPR-Sitzung"}
              </h1>
            ) : (
              <input
                aria-label="Titel der Sitzung"
                value={p.title}
                onChange={(e) => set({ title: e.target.value })}
                maxLength={120}
                placeholder="LPR-Sitzung"
                className="w-full rounded-md bg-transparent font-display text-3xl font-extrabold leading-tight outline-none ring-ring focus-visible:ring-2"
              />
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              {ro ? (
                <span>{formatMeetingDate(p.meeting_date)}</span>
              ) : (
                <>
                  <Label htmlFor="meeting-date" className="text-ink-soft">
                    Sitzung am
                  </Label>
                  <Input
                    id="meeting-date"
                    type="date"
                    value={p.meeting_date}
                    onChange={(e) => e.target.value && set({ meeting_date: e.target.value })}
                    className="h-8 w-auto bg-note-paper"
                  />
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 print:hidden export-hide">
            {!ro && <SaveBadge status={status} />}
            <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
              <Printer /> Als PDF speichern
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={exportingPng}
              onClick={async () => {
                setExportingPng(true);
                try {
                  const svg = protocolSvg(p);
                  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const image = new Image();
                  image.onload = () => {
                    try {
                      const canvas = document.createElement("canvas");
                      canvas.width = image.width * 2;
                      canvas.height = image.height * 2;
                      const context = canvas.getContext("2d");
                      if (!context) throw new Error("Canvas ist nicht verfügbar.");
                      context.scale(2, 2);
                      context.drawImage(image, 0, 0);
                      URL.revokeObjectURL(url);
                      canvas.toBlob((png) => {
                        if (!png) {
                          toast.error("PNG konnte nicht erstellt werden.");
                          setExportingPng(false);
                          return;
                        }
                        const downloadUrl = URL.createObjectURL(png);
                        const link = document.createElement("a");
                        link.href = downloadUrl;
                        link.download = "lpr-protokoll-" + p.meeting_date + ".png";
                        link.click();
                        URL.revokeObjectURL(downloadUrl);
                        toast.success("PNG wurde exportiert.");
                        setExportingPng(false);
                      }, "image/png");
                    } catch (error) {
                      URL.revokeObjectURL(url);
                      toast.error("PNG-Export fehlgeschlagen", {
                        description: error instanceof Error ? error.message : "Unbekannter Fehler",
                      });
                      setExportingPng(false);
                    }
                  };
                  image.onerror = () => {
                    URL.revokeObjectURL(url);
                    toast.error("PNG konnte nicht gerendert werden.");
                    setExportingPng(false);
                  };
                  image.src = url;
                } catch (error) {
                  toast.error("PNG-Export fehlgeschlagen", {
                    description: error instanceof Error ? error.message : "Unbekannter Fehler",
                  });
                  setExportingPng(false);
                }
              }}
            >
              {exportingPng ? "PNG wird erstellt …" : "Als PNG exportieren"}
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Rollen */}
        <section className="note tilt-1 relative rounded-sm bg-note-yellow px-5 pb-6 pt-8 text-ink">
          <span className="tape" aria-hidden />
          <h2 className="font-hand text-4xl leading-none">Rollen</h2>
          <div className="mt-4 space-y-3">
            {PROTOCOL_ROLES.map((r) => (
              <div key={r.key} className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-3">
                <Label htmlFor={`role-${r.key}`} className="font-bold">
                  {r.label}
                </Label>
                {ro ? (
                  <span className="min-h-9 py-1.5">{p.roles[r.key] || "–"}</span>
                ) : (
                  <Input
                    id={`role-${r.key}`}
                    list="lpr-members"
                    value={p.roles[r.key]}
                    onChange={(e) => set({ roles: { ...p.roles, [r.key]: e.target.value } })}
                    maxLength={60}
                    placeholder="Name"
                    className="bg-note-paper"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Abwesende */}
        <AbsentBlock
          absent={p.absent}
          readOnly={ro}
          suggestions={memberNames.filter(
            (n) => !p.absent.some((a) => a.toLowerCase() === n.toLowerCase()),
          )}
          onChange={(absent) => set({ absent })}
        />
      </div>

      {/* Themen */}
      <section className="note relative rounded-sm bg-note-green px-5 pb-6 pt-8 text-ink sm:px-8">
        <span className="pin" aria-hidden />
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-hand text-4xl leading-none">Themen</h2>
          <span className="text-sm font-semibold text-ink-soft">
            {p.topics.length === 0
              ? "Noch keine Themen"
              : `${openTopics} offen · ${p.topics.length - openTopics} erledigt`}
          </span>
        </div>
        <div className="mt-4 space-y-4">
          {p.topics.map((t) => (
            <article
              key={t.id}
              className="overflow-hidden rounded-lg border border-ink/15 bg-note-paper/70"
            >
              <div className="flex min-w-0 items-center gap-3 bg-ink/5 px-3 py-3">
                <Checkbox
                  aria-label={`${t.text} abhaken`}
                  checked={t.done}
                  disabled={ro}
                  onCheckedChange={() => set({ topics: toggleTopic(p.topics, t.id) })}
                />
                {ro ? (
                  <h3
                    className={cn(
                      "min-w-0 flex-1 font-bold",
                      t.done && "text-ink-soft line-through",
                    )}
                  >
                    {t.text}
                  </h3>
                ) : (
                  <input
                    aria-label="Thema"
                    value={t.text}
                    onChange={(e) =>
                      set({
                        topics: p.topics.map((x) =>
                          x.id === t.id ? { ...x, text: e.target.value } : x,
                        ),
                      })
                    }
                    className={cn(
                      "min-w-0 flex-1 rounded bg-transparent px-1 font-bold outline-none ring-ring focus-visible:ring-2",
                      t.done && "text-ink-soft line-through",
                    )}
                  />
                )}
                {!ro && (
                  <button
                    type="button"
                    aria-label="Thema entfernen"
                    onClick={() => set({ topics: p.topics.filter((x) => x.id !== t.id) })}
                    className="rounded-full p-1 text-ink-soft hover:bg-secondary hover:text-destructive print:hidden"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
              {ro ? (
                <p className="min-h-12 whitespace-pre-wrap px-4 py-3 text-sm">
                  {t.description || "Keine Beschreibung eingetragen."}
                </p>
              ) : (
                <Textarea
                  aria-label={`Beschreibung zu ${t.text || "Thema"}`}
                  rows={3}
                  value={t.description}
                  onChange={(e) =>
                    set({
                      topics: p.topics.map((x) =>
                        x.id === t.id ? { ...x, description: e.target.value } : x,
                      ),
                    })
                  }
                  placeholder="Beschreibung, Gesprächsverlauf und Ergebnisse zu diesem Thema …"
                  className="min-h-20 resize-y rounded-none border-0 bg-transparent shadow-none focus-visible:ring-2 focus-visible:ring-inset"
                />
              )}
            </article>
          ))}
        </div>
        {!ro && (
          <AddRow
            placeholder="Neues Thema …"
            label="Thema hinzufügen"
            onAdd={(text) => set({ topics: addTopic(p.topics, text) })}
          />
        )}
      </section>

      {/* Notizen */}
      <section className="note relative rounded-sm bg-note-paper px-5 pb-6 pt-8 text-ink sm:px-8">
        <span className="tape" aria-hidden />
        <h2 className="font-hand text-4xl leading-none">Notizen</h2>
        {ro ? (
          <p className="mt-3 whitespace-pre-line">{p.notes || "–"}</p>
        ) : (
          <Textarea
            aria-label="Notizen"
            rows={6}
            value={p.notes}
            onChange={(e) => set({ notes: e.target.value })}
            placeholder="Beschlüsse, Aufgaben, wer macht was bis wann …"
            className="mt-3 bg-note-paper"
          />
        )}
      </section>

      {!ro && (
        <div className="flex justify-end print:hidden">
          <Button
            type="button"
            variant="ghost"
            className="bg-note-paper/80 text-destructive"
            onClick={remove}
          >
            <Trash2 /> Protokoll löschen
          </Button>
        </div>
      )}
    </div>
  );
}

function SaveBadge({ status }: { status: SaveState }) {
  const text = {
    saved: "Gespeichert",
    dirty: "Änderungen …",
    saving: "Speichert …",
    error: "Nicht gespeichert",
  }[status];
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        status === "error"
          ? "bg-destructive text-destructive-foreground"
          : "bg-secondary text-ink-soft",
      )}
    >
      {status === "saved" && <Check className="size-3" />}
      {text}
    </span>
  );
}

function AbsentBlock({
  absent,
  readOnly,
  suggestions,
  onChange,
}: {
  absent: string[];
  readOnly: boolean;
  suggestions: string[];
  onChange: (absent: string[]) => void;
}) {
  return (
    <section className="note tilt-2 relative rounded-sm bg-note-pink px-5 pb-6 pt-8 text-ink">
      <span className="pin" aria-hidden />
      <h2 className="flex items-center gap-2 font-hand text-4xl leading-none">
        <UserX className="size-6" /> Abwesende
      </h2>
      {absent.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft">Alle da – oder noch niemand eingetragen.</p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {absent.map((name) => (
            <li
              key={name}
              className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold shadow-sm"
            >
              {name}
              {!readOnly && (
                <button
                  type="button"
                  aria-label={`${name} entfernen`}
                  onClick={() => onChange(absent.filter((a) => a !== name))}
                  className="-mr-1 rounded-full p-0.5 text-ink-soft hover:text-destructive print:hidden"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!readOnly && (
        <>
          <AddRow
            placeholder="Name …"
            label="Person hinzufügen"
            list="lpr-members"
            onAdd={(n) => onChange(addAbsent(absent, n))}
          />
          {suggestions.length > 0 && (
            <div className="mt-3 print:hidden">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Aus dem Rat
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {suggestions.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onChange(addAbsent(absent, n))}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-2.5 py-0.5 text-xs font-semibold hover:bg-note-paper"
                  >
                    <Plus className="size-3" /> {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function AddRow({
  placeholder,
  label,
  list,
  onAdd,
}: {
  placeholder: string;
  label: string;
  list?: string | undefined;
  onAdd: (text: string) => void;
}) {
  const [text, setText] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text);
    setText("");
  }
  return (
    <form onSubmit={submit} className="mt-4 flex gap-2 print:hidden">
      <Input
        aria-label={placeholder.replace(" …", "")}
        value={text}
        list={list}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        maxLength={200}
        className="bg-note-paper"
      />
      <Button type="submit" disabled={!text.trim()}>
        <Plus /> Hinzufügen
      </Button>
    </form>
  );
}
