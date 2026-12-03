import { useState } from "react";
import { CalendarDays, Plus, Pencil } from "lucide-react";
import type { BoardEvent } from "@/lib/board";
import { formatDayNumber, formatMonthShort, formatWeekdayTime } from "@/lib/format";
import { EventEditor } from "./editors";

export function EventsCard({ events, editable }: { events: BoardEvent[]; editable: boolean }) {
  const [editing, setEditing] = useState<{
    open: boolean;
    item?: BoardEvent | undefined;
    key: number;
  }>({ open: false, key: 0 });
  const open = (item?: BoardEvent) => setEditing((s) => ({ open: true, item, key: s.key + 1 }));

  return (
    <section className="note tilt-2 relative rounded-sm bg-note-paper px-5 pb-5 pt-7 text-ink">
      <span className="pin pin-green" aria-hidden />
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-hand text-4xl leading-none">
          <CalendarDays className="size-6 text-primary" /> Termine
        </h2>
        {editable && (
          <button
            type="button"
            onClick={() => open()}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground"
          >
            <Plus className="size-3" /> Neu
          </button>
        )}
      </div>
      {events.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft">Gerade stehen keine Termine an.</p>
      ) : (
        <ul className="note-lined mt-3 divide-y divide-border">
          {events.map((ev) => (
            <li key={ev.id} className="flex gap-4 py-3">
              <div className="w-12 shrink-0 text-center">
                <div className="font-display text-2xl font-extrabold leading-none">
                  {formatDayNumber(ev.starts_at)}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-pin">
                  {formatMonthShort(ev.starts_at)}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-snug">{ev.title}</p>
                <p className="text-sm text-ink-soft">
                  {formatWeekdayTime(ev.starts_at)}
                  {ev.location && ` · ${ev.location}`}
                </p>
                {ev.description && <p className="text-sm text-ink-soft">{ev.description}</p>}
              </div>
              {editable && (
                <button
                  type="button"
                  aria-label={`${ev.title} bearbeiten`}
                  onClick={() => open(ev)}
                  className="self-start text-ink-soft hover:text-ink"
                >
                  <Pencil className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editable && (
        <EventEditor
          key={editing.key}
          open={editing.open}
          item={editing.item}
          onOpenChange={(o) => setEditing((s) => ({ ...s, open: o }))}
        />
      )}
    </section>
  );
}
