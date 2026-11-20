import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { boardQuery, CATEGORIES, type Category, type Post } from "@/lib/board";
import { useAuth } from "@/lib/auth";
import { BoardHeader } from "@/components/board/BoardHeader";
import { PinnedNote, StickyNote } from "@/components/board/StickyNote";
import { EventsCard } from "@/components/board/EventsCard";
import { CouncilCard } from "@/components/board/CouncilCard";
import { IdeaBox } from "@/components/board/IdeaBox";
import { PostEditor } from "@/components/board/editors";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Schwarzes Brett · Lernpartner:innenrat Friedensschule Osnabrück" },
      {
        name: "description",
        content:
          "Neuigkeiten, Termine, Ideen- und Kummerkasten des Lernpartner:innenrats der Friedensschule Osnabrück.",
      },
      { property: "og:title", content: "Schwarzes Brett des Lernpartner:innenrats" },
      {
        property: "og:description",
        content: "Was der LPR der Friedensschule Osnabrück gerade plant – alles auf einen Blick.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(boardQuery),
  component: Index,
});

type Filter = "alle" | Category;

function Index() {
  const { data } = useSuspenseQuery(boardQuery);
  const { user, canEdit } = useAuth();
  const editable = Boolean(user && canEdit);
  const [filter, setFilter] = useState<Filter>("alle");
  const [editing, setEditing] = useState<{ open: boolean; item?: Post | undefined; key: number }>({ open: false, key: 0 });
  const openEditor = (item?: Post) => setEditing((s) => ({ open: true, item, key: s.key + 1 }));

  const pinned = data.posts.filter((p) => p.pinned);
  const notes = data.posts.filter((p) => !p.pinned && (filter === "alle" || p.category === filter));

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8">
      <BoardHeader />

      <div className="board-frame mt-5 px-4 pb-8 pt-8 sm:px-8 sm:pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-8">
            {pinned.map((p) => (
              <PinnedNote key={p.id} post={p} onEdit={editable ? () => openEditor(p) : undefined} />
            ))}

            <div className="flex flex-wrap items-center gap-2">
              {(["alle", ...Object.keys(CATEGORIES)] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-bold shadow-sm transition-colors",
                    filter === f ? "bg-ink text-note-paper" : "bg-note-paper/85 text-ink hover:bg-note-paper",
                  )}
                >
                  {f === "alle" ? "Alles" : CATEGORIES[f]}
                </button>
              ))}
              {editable && (
                <button
                  type="button"
                  onClick={() => openEditor()}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-pin px-4 py-1.5 text-sm font-bold text-accent-foreground shadow-md transition-transform hover:-translate-y-0.5"
                >
                  <Plus className="size-4" /> Zettel anpinnen
                </button>
              )}
            </div>

            {notes.length === 0 ? (
              <p className="rounded-md bg-note-paper/80 p-6 text-center font-hand text-2xl">
                Hier hängt gerade nichts.
              </p>
            ) : (
              <div className="columns-1 gap-7 pt-2 sm:columns-2">
                {notes.map((p, i) => (
                  <StickyNote key={p.id} post={p} index={i} onEdit={editable ? () => openEditor(p) : undefined} />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-10">
            <EventsCard events={data.events} editable={editable} />
            <CouncilCard members={data.members} editable={editable} />
          </aside>
        </div>

        <div className="mt-12">
          <IdeaBox />
        </div>
      </div>

      <footer className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 py-6 text-sm font-semibold text-ink/70">
        <span>
          {!user && (
            <Link
              to="/auth"
              className="text-xs font-normal text-ink/40 underline-offset-2 hover:text-ink/70 hover:underline"
            >
              LPR-Login
            </Link>
          )}
        </span>
        <span className="text-center">Lernpartner:innenrat der Friedensschule Osnabrück</span>
        <span />
      </footer>

      {editable && (
        <PostEditor
          key={editing.key}
          open={editing.open}
          item={editing.item}
          onOpenChange={(o) => setEditing((s) => ({ ...s, open: o }))}
        />
      )}
    </main>
  );
}
