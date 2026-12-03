import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BoardHeader } from "./BoardHeader";

export function NoAccess() {
  return (
    <main className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <BoardHeader />
      <div className="board-frame mt-5 px-4 pb-10 pt-8 sm:px-8">
        <p className="rounded-md bg-note-paper p-6 text-center font-hand text-2xl text-ink">
          Diesen Bereich sehen nur Admins.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold text-ink shadow-sm"
        >
          <ArrowLeft className="size-4" /> Zum Brett
        </Link>
      </div>
    </main>
  );
}
