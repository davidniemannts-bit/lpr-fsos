import { Pencil } from "lucide-react";
import { CATEGORIES, TILTS, noteColorClass, type Category, type Post } from "@/lib/board";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { decodeSurvey, type SurveyNote } from "@/lib/surveys";
import { SurveyEmbed } from "./SurveyEmbed";

export function CategoryTag({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-ink/25 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-soft">
      {CATEGORIES[category as Category] ?? category}
    </span>
  );
}

function SurveyList({ note }: { note: SurveyNote }) {
  return (
    <div className="space-y-5">
      {note.surveys.map((survey, index) => (
        <SurveyEmbed key={`${survey.provider}:${survey.url}:${index}`} survey={survey} />
      ))}
    </div>
  );
}

export function StickyNote({
  post,
  index,
  onEdit,
}: {
  post: Post;
  index: number;
  onEdit?: (() => void) | undefined;
}) {
  const survey = decodeSurvey(post.body);
  return (
    <article
      className={cn(
        "note animate-pin-drop mb-7 break-inside-avoid rounded-sm px-5 pb-5 pt-7 text-ink",
        noteColorClass(post.color),
        TILTS[index % TILTS.length],
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      {index % 3 === 1 ? (
        <span className="tape" aria-hidden />
      ) : (
        <span className="pin" aria-hidden />
      )}
      <div className="flex items-center justify-between gap-2">
        <CategoryTag category={survey ? "Umfrage" : post.category} />
        <time className="text-xs text-ink-soft">{formatDate(post.created_at)}</time>
      </div>
      <h3 className="mt-3 font-hand text-3xl leading-none">{post.title}</h3>
      {survey ? (
        <SurveyList note={survey} />
      ) : (
        post.body && (
          <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{post.body}</p>
        )
      )}
      <p className="mt-3 text-xs font-semibold text-ink-soft">
        angepinnt von {post.author_name || "LPR"}
      </p>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink-soft underline-offset-2 hover:text-ink hover:underline"
        >
          <Pencil className="size-3" /> Bearbeiten
        </button>
      )}
    </article>
  );
}

export function PinnedNote({ post, onEdit }: { post: Post; onEdit?: (() => void) | undefined }) {
  const survey = decodeSurvey(post.body);
  return (
    <article
      className={cn(
        "note tilt-3 relative rounded-sm px-6 pb-6 pt-8 text-ink sm:px-8",
        noteColorClass(post.color),
      )}
    >
      <span className="pin" aria-hidden />
      <p className="font-hand text-2xl text-pin">Wichtig!</p>
      <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
        {post.title}
      </h2>
      {survey ? (
        <SurveyList note={survey} />
      ) : (
        post.body && (
          <p className="mt-2 max-w-2xl whitespace-pre-line text-base leading-relaxed">
            {post.body}
          </p>
        )
      )}
      <p className="mt-3 text-xs font-semibold text-ink-soft">
        angepinnt von {post.author_name || "LPR"}
      </p>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink-soft underline-offset-2 hover:text-ink hover:underline"
        >
          <Pencil className="size-3" /> Bearbeiten
        </button>
      )}
    </article>
  );
}
