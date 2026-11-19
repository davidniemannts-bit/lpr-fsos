import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Öffentliche Leseabfrage fürs Brett: nur Daten, die ohnehin für alle sichtbar sind.
export const getBoard = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const sb = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
  const [posts, events, members] = await Promise.all([
    sb
      .from("posts")
      .select("id, title, body, category, color, pinned, created_at")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false }),
    sb
      .from("events")
      .select("id, title, starts_at, location, description")
      .gte("starts_at", since)
      .order("starts_at")
      .limit(20),
    sb
      .from("council_members")
      .select("id, name, role_title, class_group, sort_order")
      .order("sort_order")
      .order("created_at"),
  ]);

  const error = posts.error ?? events.error ?? members.error;
  if (error) throw new Error(error.message);

  return { posts: posts.data ?? [], events: events.data ?? [], members: members.data ?? [] };
});
