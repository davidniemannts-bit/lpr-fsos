import { useState, type FormEvent } from "react";
import { Lightbulb, HeartCrack, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Kind = "idee" | "kummer";

export function IdeaBox() {
  const [kind, setKind] = useState<Kind>("idee");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (text.length < 3) {
      toast.error("Schreib bitte etwas mehr.");
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("box_messages")
      .insert({ kind, message: text, sender_name: name.trim() || null });
    setBusy(false);
    if (error) {
      toast.error("Konnte nicht eingeworfen werden", { description: error.message });
      return;
    }
    setMessage("");
    setName("");
    setSent(true);
  }

  return (
    <section className="note relative rounded-sm bg-note-green px-5 pb-6 pt-8 text-ink sm:px-8">
      <span className="pin" aria-hidden />
      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:gap-10">
        <div>
          <h2 className="font-hand text-4xl leading-none sm:text-5xl">Ideen- & Kummerkasten</h2>
          <p className="mt-3 leading-relaxed">
            Du hast eine Idee für unsere Schule oder dich stört etwas? Wirf es hier ein – gern auch
            ohne Namen. Nur der Lernpartner:innenrat liest mit.
          </p>
        </div>
        {sent ? (
          <div className="flex flex-col items-start justify-center gap-3 rounded-md bg-note-paper p-5">
            <p className="font-hand text-3xl">Danke! Ist im Kasten.</p>
            <p className="text-sm text-ink-soft">
              Wir schauen uns alles in der nächsten Sitzung an.
            </p>
            <Button variant="outline" size="sm" onClick={() => setSent(false)}>
              Noch etwas einwerfen
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex gap-2" role="radiogroup" aria-label="Art">
              {(
                [
                  ["idee", "Idee", Lightbulb],
                  ["kummer", "Kummer", HeartCrack],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={kind === value}
                  onClick={() => setKind(value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-bold transition-colors",
                    kind === value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-ink/20 bg-note-paper hover:bg-secondary",
                  )}
                >
                  <Icon className="size-4" /> {label}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="box-msg" className="sr-only">
                Deine Nachricht
              </Label>
              <Textarea
                id="box-msg"
                rows={4}
                maxLength={2000}
                className="bg-note-paper"
                placeholder={kind === "idee" ? "Meine Idee ist …" : "Mich stört …"}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                aria-label="Name (freiwillig)"
                placeholder="Name & Klasse (freiwillig)"
                className="bg-note-paper"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Button type="submit" disabled={busy} className="shrink-0">
                <Send /> {busy ? "Wird eingeworfen …" : "Einwerfen"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
