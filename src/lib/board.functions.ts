import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  SUPABASE_PUBLISHABLE_KEY_FALLBACK,
  SUPABASE_URL_FALLBACK,
} from "@/integrations/supabase/config";

const DEFAULT_SETTINGS = {
  board_title: "Schwarzes Brett",
  board_subtitle: "Lernpartner:innenrat · Friedensschule Osnabrück",
  announcement: "",
  signup_open: true,
  posting_open: true,
};

// Öffentliche Leseabfrage fürs Brett: nur Daten, die ohnehin für alle sichtbar sind.
export const getBoard = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || SUPABASE_PUBLISHABLE_KEY_FALLBACK;
  const url = process.env["SUPABASE_URL"] || SUPABASE_URL_FALLBACK;
  const sb = createClient<Database>(url, key, {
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
  const [posts, events, members, settings] = await Promise.all([
    sb
      .from("posts")
      .select("id, title, body, category, color, pinned, created_at, created_by, author_name")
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
    sb
      .from("app_settings")
      .select("board_title, board_subtitle, announcement, signup_open, posting_open")
      .maybeSingle(),
  ]);

  const error = posts.error ?? events.error ?? members.error ?? settings.error;
  if (error) throw new Error(error.message);

  return {
    posts: posts.data ?? [],
    events: events.data ?? [],
    members: members.data ?? [],
    settings: settings.data ?? DEFAULT_SETTINGS,
  };
});
