import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { boardQuery, CATEGORIES, type Category } from "@/lib/board";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PostsPanel() {
  const qc = useQueryClient();
  const { data } = useQuery(boardQuery);
  const done = (msg: string) => () => {
    toast.success(msg);
    qc.invalidateQueries({ queryKey: ["board"] });
  };
  const onError = (e: Error) => toast.error("Das hat nicht geklappt", { description: e.message });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: done("Beitrag abgehängt"),
    onError,
  });
  const pin = useMutation({
    mutationFn: async (v: { id: string; pinned: boolean }) => {
      const { error } = await supabase.from("posts").update({ pinned: v.pinned }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: done("Gespeichert"),
    onError,
  });

  const posts = data?.posts ?? [];

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {posts.length} Beiträge am Brett. Als Admin darfst du jeden Beitrag abhängen oder als
        „Wichtig“ markieren. Bearbeiten kannst du sie direkt am Brett.
      </p>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {posts.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">{p.title}</p>
              <p className="text-xs text-ink-soft">
                {CATEGORIES[p.category as Category] ?? p.category} · von {p.author_name || "LPR"} ·{" "}
                {formatDateTime(p.created_at)}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                size="sm"
                variant="outline"
                aria-pressed={p.pinned}
                className={cn(p.pinned && "border-pin text-pin")}
                onClick={() => pin.mutate({ id: p.id, pinned: !p.pinned })}
              >
                <Star /> {p.pinned ? "Wichtig" : "Normal"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive"
                onClick={() => {
                  if (confirm(`„${p.title}“ abhängen?`)) remove.mutate(p.id);
                }}
              >
                <Trash2 /> Abhängen
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
