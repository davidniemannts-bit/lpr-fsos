import { useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORIES,
  NOTE_COLORS,
  type BoardEvent,
  type Category,
  type Member,
  type NoteColor,
  type Post,
} from "@/lib/board";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

type EditorProps<T> = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: T | undefined;
};

function useSaver(onDone: () => void) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function run(
    action: () => PromiseLike<{ error: { message: string } | null }>,
    msg: string,
  ) {
    setBusy(true);
    const { error } = await action();
    setBusy(false);
    if (error) {
      toast.error("Das hat nicht geklappt", { description: error.message });
      return;
    }
    toast.success(msg);
    await queryClient.invalidateQueries({ queryKey: ["board"] });
    onDone();
  }
  return { busy, run };
}

function EditorShell({
  open,
  onOpenChange,
  title,
  description,
  onSubmit,
  onDelete,
  busy,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  onSubmit: (e: FormEvent) => void;
  onDelete?: (() => void) | undefined;
  busy: boolean;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-note-paper sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-hand text-3xl font-normal">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          <DialogFooter className="gap-2 sm:justify-between">
            {onDelete ? (
              <Button
                type="button"
                variant="ghost"
                className="text-destructive"
                onClick={onDelete}
                disabled={busy}
              >
                Abhängen
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" disabled={busy}>
              {busy ? "Speichern …" : "Speichern"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PostEditor({ open, onOpenChange, item }: EditorProps<Post>) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [body, setBody] = useState(item?.body ?? "");
  const [category, setCategory] = useState<Category>((item?.category as Category) ?? "info");
  const [color, setColor] = useState<NoteColor>((item?.color as NoteColor) ?? "yellow");
  const [pinned, setPinned] = useState(item?.pinned ?? false);
  const { isAdmin } = useAuth();
  const { busy, run } = useSaver(() => onOpenChange(false));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Bitte gib eine Überschrift ein.");
      return;
    }
    const values = {
      title: title.trim(),
      body: body.trim(),
      category,
      color,
      ...(isAdmin ? { pinned } : {}),
    };
    run(
      () =>
        item
          ? supabase.from("posts").update(values).eq("id", item.id)
          : supabase.from("posts").insert(values),
      item ? "Zettel aktualisiert" : "Zettel angepinnt",
    );
  }

  return (
    <EditorShell
      open={open}
      onOpenChange={onOpenChange}
      title={item ? "Zettel bearbeiten" : "Neuer Zettel"}
      description="Neuigkeiten, Aushänge, Gesuche – alles, was alle wissen sollen."
      onSubmit={submit}
      onDelete={
        item
          ? () => run(() => supabase.from("posts").delete().eq("id", item.id), "Zettel abgehängt")
          : undefined
      }
      busy={busy}
    >
      <div className="space-y-1.5">
        <Label htmlFor="post-title">Überschrift</Label>
        <Input
          id="post-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="post-body">Text</Label>
        <Textarea
          id="post-body"
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={1500}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Art</Label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORIES) as Category[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm font-semibold transition-colors",
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-secondary",
              )}
            >
              {CATEGORIES[c]}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Zettelfarbe</Label>
        <div className="flex gap-3">
          {(Object.keys(NOTE_COLORS) as NoteColor[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-label={NOTE_COLORS[c].label}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={cn(
                "size-9 rounded-sm border border-ink/15 shadow-sm transition-transform",
                NOTE_COLORS[c].className,
                color === c && "scale-110 ring-2 ring-primary ring-offset-2",
              )}
            />
          ))}
        </div>
      </div>
      {isAdmin && (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={pinned} onCheckedChange={(v) => setPinned(v === true)} />
          Oben als „Wichtig!“ anpinnen (nur Admins)
        </label>
      )}
    </EditorShell>
  );
}

function toLocalInput(iso?: string) {
  return iso ? format(new Date(iso), "yyyy-MM-dd'T'HH:mm") : "";
}

export function EventEditor({ open, onOpenChange, item }: EditorProps<BoardEvent>) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [startsAt, setStartsAt] = useState(toLocalInput(item?.starts_at));
  const [location, setLocation] = useState(item?.location ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const { busy, run } = useSaver(() => onOpenChange(false));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !startsAt) {
      toast.error("Bitte Titel und Datum angeben.");
      return;
    }
    const values = {
      title: title.trim(),
      starts_at: new Date(startsAt).toISOString(),
      location: location.trim(),
      description: description.trim(),
    };
    run(
      () =>
        item
          ? supabase.from("events").update(values).eq("id", item.id)
          : supabase.from("events").insert(values),
      item ? "Termin aktualisiert" : "Termin eingetragen",
    );
  }

  return (
    <EditorShell
      open={open}
      onOpenChange={onOpenChange}
      title={item ? "Termin bearbeiten" : "Neuer Termin"}
      description="Sitzungen, Aktionen und alles, was im Kalender stehen sollte."
      onSubmit={submit}
      onDelete={
        item
          ? () => run(() => supabase.from("events").delete().eq("id", item.id), "Termin entfernt")
          : undefined
      }
      busy={busy}
    >
      <div className="space-y-1.5">
        <Label htmlFor="ev-title">Was?</Label>
        <Input
          id="ev-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ev-date">Wann?</Label>
          <Input
            id="ev-date"
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ev-loc">Wo?</Label>
          <Input
            id="ev-loc"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            maxLength={80}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ev-desc">Notiz</Label>
        <Input
          id="ev-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={200}
        />
      </div>
    </EditorShell>
  );
}

export function MemberEditor({ open, onOpenChange, item }: EditorProps<Member>) {
  const [name, setName] = useState(item?.name ?? "");
  const [roleTitle, setRoleTitle] = useState(item?.role_title ?? "");
  const [classGroup, setClassGroup] = useState(item?.class_group ?? "");
  const [sortOrder, setSortOrder] = useState(String(item?.sort_order ?? 10));
  const { busy, run } = useSaver(() => onOpenChange(false));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Bitte einen Namen angeben.");
      return;
    }
    const values = {
      name: name.trim(),
      role_title: roleTitle.trim(),
      class_group: classGroup.trim(),
      sort_order: Number.parseInt(sortOrder, 10) || 0,
    };
    run(
      () =>
        item
          ? supabase.from("council_members").update(values).eq("id", item.id)
          : supabase.from("council_members").insert(values),
      item ? "Gespeichert" : "Willkommen im Rat!",
    );
  }

  return (
    <EditorShell
      open={open}
      onOpenChange={onOpenChange}
      title={item ? "Mitglied bearbeiten" : "Neues Ratsmitglied"}
      description="Wer sitzt im Lernpartner:innenrat und kümmert sich um was?"
      onSubmit={submit}
      onDelete={
        item
          ? () => run(() => supabase.from("council_members").delete().eq("id", item.id), "Entfernt")
          : undefined
      }
      busy={busy}
    >
      <div className="space-y-1.5">
        <Label htmlFor="m-name">Name</Label>
        <Input id="m-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="m-role">Aufgabe</Label>
          <Input
            id="m-role"
            placeholder="z. B. Sprecherin"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            maxLength={40}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-class">Jahrgang / Gruppe</Label>
          <Input
            id="m-class"
            value={classGroup}
            onChange={(e) => setClassGroup(e.target.value)}
            maxLength={40}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="m-sort">Reihenfolge (kleine Zahl = weiter oben)</Label>
        <Input
          id="m-sort"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        />
      </div>
    </EditorShell>
  );
}
