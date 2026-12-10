import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, ClipboardList, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { PROTOCOL_SELECT, formatMeetingDate, parseProtocol } from "@/lib/protocols";
import { BoardHeader } from "@/components/board/BoardHeader";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/protokolle/")({
  head: () => ({
    meta: [
      { title: "Protokolle · LPR Friedensschule Osnabrück" },
      {
        name: "description",
        content: "Sitzungsprotokolle des Lernpartner:innenrats der Friedensschule Osnabrück.",
      },
      { property: "og:title", content: "Protokolle · LPR Friedensschule" },
      { property: "og:description", content: "Interner Bereich des Lernpartner:innenrats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProtocolListPage,
});

export const protocolListQuery = {
  queryKey: ["protocols", "list"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("protocols")
      .select(PROTOCOL_SELECT)
      .order("meeting_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(parseProtocol);
  },
};

const NOTE_BG = ["bg-note-yellow", "bg-note-blue", "bg-note-green", "bg-note-pink"] as const;

function ProtocolListPage() {
  const { features } = useAuth();
  const canEdit = features.protocols;
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery(protocolListQuery);
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    const { data: row, error: err } = await supabase
      .from("protocols")
      .insert({ title: "LPR-Sitzung" })
      .select("id")
      .single();
    setBusy(false);
    if (err) {
      toast.error("Protokoll konnte nicht angelegt werden", { description: err.message });
      return;
    }
    navigate({ to: "/protokolle/$id", params: { id: row.id } });
  }

  return (
    <main className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <BoardHeader />
      <div className="board-frame mt-5 px-4 pb-10 pt-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold text-ink shadow-sm"
          >
            <ArrowLeft className="size-4" /> Zum Brett
          </Link>
          {canEdit && (
            <button
              type="button"
              onClick={create}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-pin px-4 py-1.5 text-sm font-bold text-accent-foreground shadow-md transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Plus className="size-4" /> {busy ? "Wird angelegt …" : "Neues Protokoll"}
            </button>
          )}
        </div>
        <h1 className="mt-6 flex items-center gap-3 font-hand text-5xl leading-none text-ink">
          <ClipboardList className="size-9" /> Protokolle
        </h1>
        {isLoading && <p className="mt-2 font-semibold text-ink">Wird geladen …</p>}
        {error && (
          <p className="mt-2 font-semibold text-destructive">
            Protokolle konnten nicht geladen werden.
          </p>
        )}

        {data && data.length === 0 && (
          <p className="mt-8 rounded-md bg-note-paper p-6 text-center font-hand text-2xl text-ink">
            Noch keine Protokolle.{canEdit ? " Leg das erste an!" : ""}
          </p>
        )}

        <div className="mt-8 grid gap-7 sm:grid-cols-2">
          {data?.map((p, i) => {
            const done = p.topics.filter((t) => t.done).length;
            return (
              <Link
                key={p.id}
                to="/protokolle/$id"
                params={{ id: p.id }}
                className={cn(
                  "note relative block rounded-sm px-5 pb-5 pt-7 text-ink transition-transform hover:-translate-y-1",
                  NOTE_BG[i % NOTE_BG.length],
                  i % 2 ? "tilt-2" : "tilt-1",
                )}
              >
                <span className="pin" aria-hidden />
                <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                  {formatMeetingDate(p.meeting_date)}
                </p>
                <h2 className="mt-2 font-hand text-3xl leading-none">{p.title || "LPR-Sitzung"}</h2>
                <p className="mt-3 text-sm">
                  {p.roles.vorsitz ? (
                    <>
                      Vorsitz: <b>{p.roles.vorsitz}</b> ·{" "}
                    </>
                  ) : null}
                  {p.topics.length} {p.topics.length === 1 ? "Thema" : "Themen"}
                  {p.topics.length > 0 && ` (${done} erledigt)`}
                  {p.absent.length > 0 && ` · ${p.absent.length} abwesend`}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
