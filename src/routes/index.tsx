import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Plus, X, ListChecks } from "lucide-react";
import { boardQuery, CATEGORIES, type Category, type Post } from "@/lib/board";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { BoardHeader } from "@/components/board/BoardHeader";
import { PinnedNote, StickyNote } from "@/components/board/StickyNote";
import { EventsCard } from "@/components/board/EventsCard";
import { CouncilCard } from "@/components/board/CouncilCard";
import { IdeaBox } from "@/components/board/IdeaBox";
import { PostEditor } from "@/components/board/editors";
import { cn } from "@/lib/utils";
import { canManagePost } from "@/lib/permissions";
import { decodeSurvey } from "@/lib/surveys";
import { SurveyEditor } from "@/components/board/SurveyEditor";
import { Button } from "@/components/ui/button";
import { MemberToolsPanel } from "@/components/board/MemberToolsPanel";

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
  const { user, features, canPost, isAdmin, isBanned, ready } = useAuth();
  const viewer = { userId: user?.id ?? null, isAdmin, isBanned };
  const mayManage = (p: Post) => canManagePost(viewer, p) && (decodeSurvey(p.body) ? features.surveys : features.posts);
  const [filter, setFilter] = useState<Filter>("alle");
  const [showFeedbackInfo, setShowFeedbackInfo] = useState(false);

  useEffect(() => {
    if (!ready) return;

    // Den Hinweis direkt nach Abschluss der Anmeldung-/Berechtigungsprüfung anzeigen.
    const storageKey = user ? `lpr-feedback-info-seen:${user.id}` : null;
    const alreadySeen = Boolean(
      user &&
      (user.user_metadata?.["feedback_info_seen"] === true ||
        (storageKey && window.localStorage.getItem(storageKey) === "1")),
    );
    if (alreadySeen) return;

    setShowFeedbackInfo(true);

    // Für angemeldete Personen kontoübergreifend speichern.
    if (storageKey) {
      window.localStorage.setItem(storageKey, "1");
      void supabase.auth.updateUser({ data: { feedback_info_seen: true } });
    }
  }, [ready, user?.id]);

  const continueToFeedback = () => {
    setShowFeedbackInfo(false);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
    });
  };
  const [editing, setEditing] = useState<{ open: boolean; item?: Post | undefined; key: number }>({
    open: false,
    key: 0,
  });
  const [surveyEditing, setSurveyEditing] = useState<{
    open: boolean;
    item?: Post | undefined;
    key: number;
  }>({ open: false, key: 0 });
  const openSurvey = (item?: Post) =>
    setSurveyEditing((s) => ({ open: true, item, key: s.key + 1 }));
  const openEditor = (item?: Post) => {
    if (item && decodeSurvey(item.body)) {
      openSurvey(item);
      return;
    }
    setEditing((s) => ({ open: true, item, key: s.key + 1 }));
  };

  const pinned = data.posts.filter((p) => p.pinned);
  const notes = data.posts.filter((p) => !p.pinned && (filter === "alle" || p.category === filter));

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8">
      {showFeedbackInfo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowFeedbackInfo(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-info-title"
            aria-describedby="feedback-info-description"
            className="note tilt-3 relative w-full max-w-md rounded-sm bg-note-yellow px-6 pb-7 pt-9 text-ink shadow-2xl sm:px-8 sm:pb-8"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(80, 105, 125, 0.16) 28px)",
            }}
          >
            <span className="pin" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setShowFeedbackInfo(false)}
              aria-label="Hinweis schließen"
              className="absolute right-3 top-3 rounded-full p-2 text-ink/60 transition-colors hover:bg-ink/10 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <X className="size-5" />
            </button>
            <p className="mb-2 font-hand text-2xl text-pin">Dein LPR</p>
            <h2
              id="feedback-info-title"
              className="pr-8 font-display text-2xl font-extrabold leading-tight sm:text-3xl"
            >
              Deine Meinung zählt!
            </h2>
            <p
              id="feedback-info-description"
              className="mt-4 text-base leading-relaxed text-ink/85"
            >
              Du kannst uns jederzeit Kritik, Verbesserungsvorschläge und Wünsche mitteilen. Wir
              freuen uns auf dein Feedback!
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowFeedbackInfo(false)}
                className="note tilt-3 relative inline-flex flex-1 items-center justify-center rounded-sm bg-blue-200 px-5 pb-3 pt-7 font-hand text-xl text-ink shadow-md transition-transform hover:-translate-y-1 hover:rotate-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              >
                <span className="pin" aria-hidden="true" />
                Jetzt nicht
              </button>
              <button
                type="button"
                onClick={continueToFeedback}
                className="note relative inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-sm bg-green-200 px-4 pb-3 pt-7 font-hand text-lg text-ink shadow-md transition-transform hover:-translate-y-1 hover:rotate-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              >
                <span className="pin" aria-hidden="true" />
                Jetzt Stimme abgeben →
              </button>
            </div>
          </section>
        </div>
      )}
      <BoardHeader title={data.settings.board_title} subtitle={data.settings.board_subtitle} />
      {data.settings.announcement && (
        <p className="mt-4 rounded-xl bg-note-yellow px-5 py-3 text-sm font-semibold text-ink shadow-md">
          {data.settings.announcement}
        </p>
      )}
      {user && isBanned && (
        <p className="mt-4 rounded-xl bg-destructive px-5 py-3 text-sm font-semibold text-destructive-foreground shadow-md">
          Dein Konto ist gesperrt. Du kannst nur noch lesen.
        </p>
      )}

      <div className="board-frame mt-5 px-4 pb-8 pt-8 sm:px-8 sm:pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-8">
            {pinned.map((p) => (
              <PinnedNote
                key={p.id}
                post={p}
                onEdit={mayManage(p) ? () => openEditor(p) : undefined}
              />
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
                    filter === f
                      ? "bg-ink text-note-paper"
                      : "bg-note-paper/85 text-ink hover:bg-note-paper",
                  )}
                >
                  {f === "alle" ? "Alles" : CATEGORIES[f]}
                </button>
              ))}
              {user && canPost && features.surveys && (
                <Button type="button" variant="secondary" size="sm" onClick={() => openSurvey()}>
                  <ListChecks /> Umfrage einbinden
                </Button>
              )}
              {user && canPost && features.posts && (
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
                  <StickyNote
                    key={p.id}
                    post={p}
                    index={i}
                    onEdit={mayManage(p) ? () => openEditor(p) : undefined}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-10">
            <div id="lpr-events"><EventsCard events={data.events} editable={Boolean(user && features.events)} /></div>
            <div id="lpr-council"><CouncilCard members={data.members} editable={Boolean(user && features.council)} /></div>
          </aside>
        </div>

        <div className="mt-12">
          <div id="lpr-ideas"><IdeaBox /></div>
        </div>
      </div>

      {user && !isAdmin && !isBanned && (
        <MemberToolsPanel
          posts={data.posts}
          events={data.events}
          onFilter={setFilter}
          onNewPost={() => openEditor()}
          onNewSurvey={() => openSurvey()}
          canPost={Boolean(canPost && features.posts)}
          canSurvey={Boolean(canPost && features.surveys)}
        />
      )}

      <footer className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 py-6 text-sm font-semibold text-ink/70">
        <span />
        <span className="text-center">Lernpartner:innenrat der Friedensschule Osnabrück</span>
        <span />
      </footer>

      {user && (
        <SurveyEditor
          key={`survey-${surveyEditing.key}`}
          open={surveyEditing.open}
          item={surveyEditing.item}
          onOpenChange={(open) => setSurveyEditing((s) => ({ ...s, open }))}
        />
      )}
      {user && (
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
