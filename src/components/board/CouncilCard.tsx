import { useState } from "react";
import { Plus, Users } from "lucide-react";
import type { Member } from "@/lib/board";
import { MemberEditor } from "./editors";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_BG = ["bg-note-yellow", "bg-note-pink", "bg-note-blue", "bg-note-green"] as const;

export function CouncilCard({ members, editable }: { members: Member[]; editable: boolean }) {
  const [editing, setEditing] = useState<{ open: boolean; item?: Member | undefined; key: number }>(
    { open: false, key: 0 },
  );
  const open = (item?: Member) => setEditing((s) => ({ open: true, item, key: s.key + 1 }));

  return (
    <section className="note tilt-1 relative rounded-sm bg-note-paper px-5 pb-5 pt-7 text-ink">
      <span className="tape" aria-hidden />
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-hand text-4xl leading-none">
          <Users className="size-6 text-primary" /> Wer ist im Rat?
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
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {members.map((m, i) => {
          const content = (
            <>
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-full font-display text-sm font-extrabold ${AVATAR_BG[i % AVATAR_BG.length]}`}
              >
                {initials(m.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold leading-tight">{m.name}</span>
                <span className="block truncate text-xs text-ink-soft">
                  {[m.role_title, m.class_group].filter(Boolean).join(" · ")}
                </span>
              </span>
            </>
          );
          return (
            <li key={m.id}>
              {editable ? (
                <button
                  type="button"
                  onClick={() => open(m)}
                  className="flex w-full items-center gap-2 rounded-md p-1 text-left hover:bg-secondary"
                >
                  {content}
                </button>
              ) : (
                <div className="flex items-center gap-2 p-1">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      {members.length === 0 && (
        <p className="mt-2 text-sm text-ink-soft">Noch niemand eingetragen.</p>
      )}
      {editable && (
        <MemberEditor
          key={editing.key}
          open={editing.open}
          item={editing.item}
          onOpenChange={(o) => setEditing((s) => ({ ...s, open: o }))}
        />
      )}
    </section>
  );
}
