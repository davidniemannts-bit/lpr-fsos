import { queryOptions } from "@tanstack/react-query";
import { getBoard } from "./board.functions";

export const boardQuery = queryOptions({
  queryKey: ["board"],
  queryFn: () => getBoard(),
});

export type Board = Awaited<ReturnType<typeof getBoard>>;
export type Post = Board["posts"][number];
export type BoardEvent = Board["events"][number];
export type Member = Board["members"][number];

export const CATEGORIES = {
  info: "Info",
  aktion: "Aktion",
  ergebnis: "Ergebnis",
  gesucht: "Gesucht",
} as const;
export type Category = keyof typeof CATEGORIES;

export const NOTE_COLORS = {
  yellow: { label: "Gelb", className: "bg-note-yellow" },
  pink: { label: "Rosa", className: "bg-note-pink" },
  blue: { label: "Blau", className: "bg-note-blue" },
  green: { label: "Grün", className: "bg-note-green" },
  paper: { label: "Weiß", className: "bg-note-paper" },
} as const;
export type NoteColor = keyof typeof NOTE_COLORS;

export function noteColorClass(color: string) {
  return (
    (NOTE_COLORS as Record<string, { className: string }>)[color]?.className ?? "bg-note-yellow"
  );
}

export const TILTS = ["tilt-1", "tilt-2", "tilt-3", "tilt-4"] as const;
export type Settings = Board["settings"];
