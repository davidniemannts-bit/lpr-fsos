import type { Json } from "@/integrations/supabase/types";

export const PROTOCOL_ROLES = [
  { key: "vorsitz", label: "Vorsitz" },
  { key: "zeit", label: "Zeitwächter:in" },
  { key: "regel", label: "Regelwächter:in" },
  { key: "rede", label: "Redewächter:in" },
  { key: "feedback", label: "Feedback" },
  { key: "protokoll", label: "Protokoll(führung)" },
] as const;
export type RoleKey = (typeof PROTOCOL_ROLES)[number]["key"];
export type Roles = Record<RoleKey, string>;

export type Topic = { id: string; text: string; done: boolean; description: string };

export type Protocol = {
  id: string;
  meeting_date: string;
  title: string;
  roles: Roles;
  absent: string[];
  topics: Topic[];
  notes: string;
  updated_at: string;
};

type Row = {
  id: string;
  meeting_date: string;
  title: string;
  roles: Json;
  absent: string[];
  topics: Json;
  notes: string;
  updated_at: string;
};

export function emptyRoles(): Roles {
  return Object.fromEntries(PROTOCOL_ROLES.map((r) => [r.key, ""])) as Roles;
}

export function parseProtocol(row: Row): Protocol {
  const raw =
    row.roles && typeof row.roles === "object" && !Array.isArray(row.roles) ? row.roles : {};
  const roles = emptyRoles();
  for (const r of PROTOCOL_ROLES) {
    const v = (raw as Record<string, unknown>)[r.key];
    if (typeof v === "string") roles[r.key] = v;
  }
  const topics: Topic[] = Array.isArray(row.topics)
    ? row.topics.flatMap((t) => {
        if (!t || typeof t !== "object" || Array.isArray(t)) return [];
        const o = t as Record<string, unknown>;
        if (typeof o["text"] !== "string") return [];
        return [
          {
            id: typeof o["id"] === "string" ? o["id"] : crypto.randomUUID(),
            text: o["text"],
            done: o["done"] === true,
            description: typeof o["description"] === "string" ? o["description"] : "",
          },
        ];
      })
    : [];
  return { ...row, roles, topics, absent: row.absent ?? [] };
}

/** Fügt ein Thema hinzu; leere oder reine Leerzeichen-Eingaben werden ignoriert. */
export function addTopic(topics: Topic[], text: string, id: string = crypto.randomUUID()): Topic[] {
  const t = text.trim();
  if (!t) return topics;
  return [...topics, { id, text: t, done: false, description: "" }];
}

export function toggleTopic(topics: Topic[], id: string): Topic[] {
  return topics.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

/** Fügt eine abwesende Person hinzu; doppelte Namen (Groß/Klein egal) werden nicht nochmal eingetragen. */
export function addAbsent(list: string[], name: string): string[] {
  const n = name.trim();
  if (!n || list.some((x) => x.toLowerCase() === n.toLowerCase())) return list;
  return [...list, n];
}

export const PROTOCOL_SELECT = "id, meeting_date, title, roles, absent, topics, notes, updated_at";

export function formatMeetingDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y!, (m ?? 1) - 1, day ?? 1)));
}
