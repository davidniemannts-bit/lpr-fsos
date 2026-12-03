import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, HeartCrack, Lightbulb, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTime } from "@/lib/format";
import { BoardHeader } from "@/components/board/BoardHeader";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { NoAccess } from "@/components/board/NoAccess";

export const Route = createFileRoute("/_authenticated/kasten")({
  head: () => ({
    meta: [
      { title: "Kummerkasten · LPR Friedensschule Osnabrück" },
      {
        name: "description",
        content: "Eingeworfene Ideen und Anliegen für den Lernpartner:innenrat.",
      },
      { property: "og:title", content: "Kummerkasten · LPR Friedensschule" },
      { property: "og:description", content: "Interner Bereich des Lernpartner:innenrats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: KastenPage,
});

const boxQuery = {
  queryKey: ["box"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("box_messages")
      .select("id, kind, message, sender_name, done, created_at")
      .order("done")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
};

function KastenPage() {
  const { isAdmin, ready } = useAuth();
  if (!ready) return null;
  if (!isAdmin) return <NoAccess />;
  return <KastenInner />;
}

function KastenInner() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery(boxQuery);

  const update = useMutation({
    mutationFn: async (v: {
      id: string;
      done?: boolean | undefined;
      remove?: boolean | undefined;
    }) => {
      const res = v.remove
        ? await supabase.from("box_messages").delete().eq("id", v.id)
        : await supabase
            .from("box_messages")
            .update({ done: Boolean(v.done) })
            .eq("id", v.id);
      if (res.error) throw res.error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["box"] }),
    onError: (e: Error) => toast.error("Das hat nicht geklappt", { description: e.message }),
  });

  const open = data?.filter((m) => !m.done).length ?? 0;

  return (
    <main className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <BoardHeader />
      <div className="board-frame mt-5 px-4 pb-10 pt-8 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold text-ink shadow-sm"
        >
          <ArrowLeft className="size-4" /> Zum Brett
        </Link>
        <h1 className="mt-6 font-hand text-5xl leading-none text-ink">Ideen- & Kummerkasten</h1>
        <p className="mt-1 font-semibold text-ink">
          {isLoading ? "Wird geöffnet …" : `${open} offen · ${data?.length ?? 0} insgesamt`}
        </p>

        {data && data.length === 0 && (
          <p className="mt-8 rounded-md bg-note-paper p-6 text-center font-hand text-2xl text-ink">
            Der Kasten ist leer.
          </p>
        )}

        <div className="mt-8 grid gap-7 sm:grid-cols-2">
          {data?.map((m, i) => (
            <article
              key={m.id}
              className={cn(
                "note relative rounded-sm px-5 pb-4 pt-7 text-ink",
                m.kind === "kummer" ? "bg-note-pink" : "bg-note-yellow",
                i % 2 ? "tilt-2" : "tilt-1",
                m.done && "opacity-60",
              )}
            >
              <span className="pin" aria-hidden />
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-soft">
                <span className="inline-flex items-center gap-1">
                  {m.kind === "kummer" ? (
                    <HeartCrack className="size-3.5" />
                  ) : (
                    <Lightbulb className="size-3.5" />
                  )}
                  {m.kind === "kummer" ? "Kummer" : "Idee"}
                  {m.done && " · erledigt"}
                </span>
                <time>{formatDateTime(m.created_at)}</time>
              </div>
              <p className="mt-3 whitespace-pre-line leading-relaxed">{m.message}</p>
              <p className="mt-3 font-hand text-xl">— {m.sender_name || "anonym"}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => update.mutate({ id: m.id, done: !m.done })}
                  className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-xs font-bold shadow-sm"
                >
                  {m.done ? <Undo2 className="size-3" /> : <Check className="size-3" />}
                  {m.done ? "Wieder öffnen" : "Erledigt"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Diesen Zettel endgültig löschen?"))
                      update.mutate({ id: m.id, remove: true });
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-xs font-bold text-destructive shadow-sm"
                >
                  <Trash2 className="size-3" /> Löschen
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
