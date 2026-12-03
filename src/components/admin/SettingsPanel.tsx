import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { boardQuery } from "@/lib/board";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function SettingsPanel() {
  const qc = useQueryClient();
  const { data } = useQuery(boardQuery);
  const [s, setS] = useState(data?.settings);
  useEffect(() => {
    if (data && !s) setS(data.settings);
  }, [data, s]);

  const save = useMutation({
    mutationFn: async () => {
      if (!s) return;
      const { error } = await supabase
        .from("app_settings")
        .update({
          board_title: s.board_title.trim() || "Schwarzes Brett",
          board_subtitle: s.board_subtitle.trim(),
          announcement: s.announcement.trim(),
          signup_open: s.signup_open,
          posting_open: s.posting_open,
        })
        .eq("id", true);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Einstellungen gespeichert");
      qc.invalidateQueries({ queryKey: ["board"] });
    },
    onError: (e: Error) => toast.error("Das hat nicht geklappt", { description: e.message }),
  });

  if (!s) return <p className="text-sm text-ink-soft">Lade Einstellungen …</p>;

  function submit(e: FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  return (
    <form onSubmit={submit} className="grid max-w-xl gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="st-title">Titel des Bretts</Label>
        <Input
          id="st-title"
          value={s.board_title}
          maxLength={60}
          onChange={(e) => setS({ ...s, board_title: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="st-sub">Untertitel</Label>
        <Input
          id="st-sub"
          value={s.board_subtitle}
          maxLength={100}
          onChange={(e) => setS({ ...s, board_subtitle: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="st-ann">Hinweis oben am Brett (leer = kein Hinweis)</Label>
        <Textarea
          id="st-ann"
          rows={2}
          value={s.announcement}
          maxLength={300}
          onChange={(e) => setS({ ...s, announcement: e.target.value })}
        />
      </div>
      <label className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
        <span>
          <span className="font-semibold">Registrierung offen</span>
          <span className="block text-xs text-ink-soft">
            Neue Leute können sich selbst ein Konto anlegen
          </span>
        </span>
        <Switch checked={s.signup_open} onCheckedChange={(v) => setS({ ...s, signup_open: v })} />
      </label>
      <label className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
        <span>
          <span className="font-semibold">Anpinnen für alle</span>
          <span className="block text-xs text-ink-soft">
            Normale Benutzer dürfen eigene Zettel anpinnen
          </span>
        </span>
        <Switch checked={s.posting_open} onCheckedChange={(v) => setS({ ...s, posting_open: v })} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Speichere …" : "Speichern"}
        </Button>
        <Button asChild variant="outline">
          <Link to="/kasten">
            <Inbox /> Kummerkasten öffnen
          </Link>
        </Button>
      </div>
    </form>
  );
}
