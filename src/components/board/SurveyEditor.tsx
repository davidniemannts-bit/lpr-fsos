import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, Save, Trash2, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { decodeSurvey, resolveSurvey, SURVEY_PROVIDERS, surveySchema, type SurveyProvider } from "@/lib/surveys";
import { saveSurvey, deleteSurvey } from "@/lib/surveys.functions";
import type { Post } from "@/lib/board";
import { SurveyEmbed } from "./SurveyEmbed";

export function SurveyEditor({ open, onOpenChange, item }: { open: boolean; onOpenChange: (open: boolean) => void; item?: Post | undefined }) {
  const initial = item ? decodeSurvey(item.body) : null;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [provider, setProvider] = useState<SurveyProvider>(initial?.provider ?? "google");
  const [url, setUrl] = useState(initial?.url ?? "");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = useServerFn(saveSurvey);
  const remove = useServerFn(deleteSurvey);
  const queryClient = useQueryClient();
  const result = surveySchema.safeParse({ title, description, provider, url });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Bitte prüfe deine Angaben."); return; }
    setBusy(true);
    setError("");
    try {
      await save({ data: { survey: result.data, ...(item ? { id: item.id } : {}) } });
      await queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success(item ? "Umfrage aktualisiert" : "Umfrage angepinnt");
      onOpenChange(false);
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Speichern nicht möglich."); }
    finally { setBusy(false); }
  }

  async function deleteItem() {
    if (!item || !window.confirm("Diese Umfrage von der Pinnwand entfernen?")) return;
    setBusy(true);
    setError("");
    try {
      await remove({ data: { id: item.id } });
      await queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("Umfrage abgehängt");
      onOpenChange(false);
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Entfernen nicht möglich."); }
    finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!busy) onOpenChange(value); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto bg-note-paper sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-hand text-3xl font-normal"><ListChecks />{item ? "Umfrage bearbeiten" : "Neue Umfrage"}</DialogTitle>
          <DialogDescription>Jotform · Microsoft Forms · Google Forms</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="min-w-0 space-y-4">
          <fieldset disabled={busy} className="min-w-0 space-y-4">
            <div className="space-y-2">
              <Label>Anbieter</Label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(SURVEY_PROVIDERS) as SurveyProvider[]).map((value) => (
                  <Button key={value} type="button" size="sm" variant={provider === value ? "default" : "outline"} aria-pressed={provider === value} onClick={() => { setProvider(value); setPreview(false); setError(""); }}>{SURVEY_PROVIDERS[value]}</Button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5"><Label htmlFor="survey-title">Titel</Label><Input id="survey-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required /></div>
            <div className="space-y-1.5"><Label htmlFor="survey-description">Beschreibung (optional)</Label><Textarea id="survey-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={2} /></div>
            <div className="space-y-1.5">
              <Label htmlFor="survey-url">Umfrage-Link oder iframe-Code</Label>
              <Textarea id="survey-url" value={url} onChange={(e) => { setUrl(e.target.value); setPreview(false); setError(""); }} maxLength={3000} rows={3} required placeholder={provider === "google" ? "https://docs.google.com/forms/d/e/…/viewform" : provider === "microsoft" ? "https://forms.office.com/r/…" : "https://form.jotform.com/…"} className="break-all" />
              {result.success && !resolveSurvey(result.data.url, provider).embedUrl && <p className="text-xs text-muted-foreground">Kurzer Google-Link: Öffnen bei Google Forms. Für die Einbindung wird der vollständige viewform-Link benötigt.</p>}
            </div>
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            {item && <Button type="button" variant="ghost" className="text-destructive" disabled={busy} onClick={() => void deleteItem()}><Trash2 /> Abhängen</Button>}
            <Button type="button" variant="outline" disabled={busy} onClick={() => { if (!result.success) setError(result.error.issues[0]?.message ?? "Bitte prüfe deine Angaben."); else { setPreview(!preview); setError(""); } }} aria-pressed={preview}><Eye /> Vorschau</Button>
            <Button type="submit" className="ml-auto" disabled={busy}><Save />{busy ? "Speichern …" : item ? "Speichern" : "Anpinnen"}</Button>
          </div>
        </form>
        {preview && result.success && <section aria-label="Umfrage-Vorschau" className="min-w-0 border-t border-border pt-4"><h3 className="break-words font-hand text-2xl">{result.data.title}</h3><SurveyEmbed key={`${provider}:${url}`} survey={result.data} /></section>}
      </DialogContent>
    </Dialog>
  );
}