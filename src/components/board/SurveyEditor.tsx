import { useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Save, Trash2, ListChecks, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  decodeSurvey,
  MAX_SURVEYS_PER_POST,
  resolveSurvey,
  SURVEY_PROVIDERS,
  surveyNoteSchema,
  type Survey,
  type SurveyProvider,
} from "@/lib/surveys";
import { saveSurvey, deleteSurvey } from "@/lib/surveys.functions";
import type { Post } from "@/lib/board";
import { SurveyEmbed } from "./SurveyEmbed";

type Draft = Survey & { localId: number };
const blankSurvey = (localId: number): Draft => ({
  localId,
  title: "",
  description: "",
  provider: "google",
  url: "",
});

export function SurveyEditor({
  open,
  onOpenChange,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: Post | undefined;
}) {
  const initial = item ? decodeSurvey(item.body) : null;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [drafts, setDrafts] = useState<Draft[]>(
    () => initial?.surveys.map((survey, localId) => ({ ...survey, localId })) ?? [blankSurvey(0)],
  );
  const nextId = useRef(initial?.surveys.length ?? 1);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = useServerFn(saveSurvey);
  const remove = useServerFn(deleteSurvey);
  const queryClient = useQueryClient();
  const note = { title, surveys: drafts.map(({ localId: _localId, ...survey }) => survey) };
  const result = surveyNoteSchema.safeParse(note);

  function update(localId: number, patch: Partial<Survey>) {
    setDrafts((current) =>
      current.map((draft) => (draft.localId === localId ? { ...draft, ...patch } : draft)),
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Bitte prüfe deine Angaben.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await save({ data: { survey: result.data, ...(item ? { id: item.id } : {}) } });
      await queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success(item ? "Umfragen aktualisiert" : "Umfragen angepinnt");
      onOpenChange(false);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Speichern nicht möglich.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem() {
    if (!item || !window.confirm("Diesen Umfrage-Zettel von der Pinnwand entfernen?")) return;
    setBusy(true);
    setError("");
    try {
      await remove({ data: { id: item.id } });
      await queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("Umfrage-Zettel abgehängt");
      onOpenChange(false);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Entfernen nicht möglich.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!busy) onOpenChange(value);
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto bg-note-paper sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-hand text-3xl font-normal">
            <ListChecks />
            {item ? "Umfragen bearbeiten" : "Neuer Umfrage-Zettel"}
          </DialogTitle>
          <DialogDescription>
            Mehrere Umfragen von Jotform, Microsoft Forms und Google Forms auf einem Zettel.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="min-w-0 space-y-5">
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="survey-note-title">Titel des Zettels</Label>
              <Input
                id="survey-note-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                required
                placeholder="z. B. Unsere Abstimmungen"
              />
            </div>
            {drafts.map((draft, index) => {
              const singleResult = surveyNoteSchema.shape.surveys.element.safeParse({
                title: draft.title,
                description: draft.description,
                provider: draft.provider,
                url: draft.url,
              });
              return (
                <section
                  key={draft.localId}
                  className="space-y-4 rounded-xl border border-border bg-secondary/45 p-4"
                  aria-label={`Umfrage ${index + 1}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-extrabold">Umfrage {index + 1}</h3>
                    {drafts.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          setDrafts((current) =>
                            current.filter((entry) => entry.localId !== draft.localId),
                          );
                          setPreview(false);
                          setError("");
                        }}
                        aria-label={`Umfrage ${index + 1} entfernen`}
                      >
                        <X /> Entfernen
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Anbieter</Label>
                    <div
                      className="flex flex-wrap gap-2"
                      role="group"
                      aria-label={`Anbieter für Umfrage ${index + 1}`}
                    >
                      {(Object.keys(SURVEY_PROVIDERS) as SurveyProvider[]).map((value) => (
                        <Button
                          key={value}
                          type="button"
                          size="sm"
                          variant={draft.provider === value ? "default" : "outline"}
                          aria-pressed={draft.provider === value}
                          onClick={() => {
                            update(draft.localId, { provider: value });
                            setPreview(false);
                            setError("");
                          }}
                        >
                          {SURVEY_PROVIDERS[value]}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`survey-title-${draft.localId}`}>Titel der Umfrage</Label>
                    <Input
                      id={`survey-title-${draft.localId}`}
                      value={draft.title}
                      onChange={(event) => update(draft.localId, { title: event.target.value })}
                      maxLength={120}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`survey-description-${draft.localId}`}>
                      Beschreibung (optional)
                    </Label>
                    <Textarea
                      id={`survey-description-${draft.localId}`}
                      value={draft.description}
                      onChange={(event) =>
                        update(draft.localId, { description: event.target.value })
                      }
                      maxLength={500}
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`survey-url-${draft.localId}`}>
                      Umfrage-Link oder iframe-Code
                    </Label>
                    <Textarea
                      id={`survey-url-${draft.localId}`}
                      value={draft.url}
                      onChange={(event) => {
                        update(draft.localId, { url: event.target.value });
                        setPreview(false);
                        setError("");
                      }}
                      maxLength={3000}
                      rows={3}
                      required
                      placeholder={
                        draft.provider === "google"
                          ? "https://docs.google.com/forms/d/e/…/viewform"
                          : draft.provider === "microsoft"
                            ? "https://forms.office.com/r/…"
                            : "https://form.jotform.com/…"
                      }
                      className="break-all"
                    />
                    {singleResult.success &&
                      !resolveSurvey(singleResult.data.url, singleResult.data.provider)
                        .embedUrl && (
                        <p className="text-xs text-muted-foreground">
                          Kurzer Google-Link: Öffnen bei Google Forms. Für die Einbindung wird der
                          vollständige viewform-Link benötigt.
                        </p>
                      )}
                  </div>
                </section>
              );
            })}
            <Button
              type="button"
              variant="outline"
              disabled={drafts.length >= MAX_SURVEYS_PER_POST}
              onClick={() => {
                setDrafts((current) => [...current, blankSurvey(nextId.current++)]);
                setPreview(false);
                setError("");
              }}
            >
              <Plus /> Weitere Umfrage
            </Button>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            {item && (
              <Button
                type="button"
                variant="ghost"
                className="text-destructive"
                disabled={busy}
                onClick={() => void deleteItem()}
              >
                <Trash2 /> Zettel abhängen
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (!result.success)
                  setError(result.error.issues[0]?.message ?? "Bitte prüfe deine Angaben.");
                else {
                  setPreview(!preview);
                  setError("");
                }
              }}
              aria-pressed={preview}
            >
              <Eye /> Vorschau
            </Button>
            <Button type="submit" className="ml-auto" disabled={busy}>
              <Save />
              {busy ? "Speichern …" : item ? "Speichern" : "Anpinnen"}
            </Button>
          </div>
        </form>
        {preview && result.success && (
          <section aria-label="Umfrage-Vorschau" className="min-w-0 border-t border-border pt-4">
            <h3 className="break-words font-hand text-2xl">{result.data.title}</h3>
            {result.data.surveys.map((survey, index) => (
              <SurveyEmbed key={`${survey.provider}:${survey.url}:${index}`} survey={survey} />
            ))}
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}
