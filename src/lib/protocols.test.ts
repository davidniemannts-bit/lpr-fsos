import { describe, expect, it } from "vitest";
import { PROTOCOL_ROLES, addAbsent, addTopic, parseProtocol, toggleTopic } from "./protocols";

describe("Protokoll", () => {
  it("hat genau die sechs Rollen", () => {
    expect(PROTOCOL_ROLES.map((r) => r.label)).toEqual([
      "Vorsitz",
      "Zeitwächter:in",
      "Regelwächter:in",
      "Redewächter:in",
      "Feedback",
      "Protokoll(führung)",
    ]);
  });

  it("neue Themen sind noch nicht abgehakt, leere werden ignoriert", () => {
    const t = addTopic([], "  Schulhof  ", "a");
    expect(t).toEqual([{ id: "a", text: "Schulhof", done: false, description: "" }]);
    expect(addTopic(t, "   ")).toBe(t);
  });

  it("Themen lassen sich abhaken und wieder öffnen", () => {
    const t = addTopic([], "Mensa", "a");
    expect(toggleTopic(t, "a")[0]!.done).toBe(true);
    expect(toggleTopic(toggleTopic(t, "a"), "a")[0]!.done).toBe(false);
  });

  it("Abwesende werden nicht doppelt eingetragen", () => {
    expect(addAbsent(["Lena"], "lena")).toEqual(["Lena"]);
    expect(addAbsent(["Lena"], "Tom")).toEqual(["Lena", "Tom"]);
  });

  it("liest gespeicherte Daten und füllt fehlende Rollen leer auf", () => {
    const p = parseProtocol({
      id: "1",
      meeting_date: "2026-11-20",
      title: "",
      notes: "",
      updated_at: "",
      roles: { vorsitz: "Lena" },
      absent: [],
      topics: [{ id: "x", text: "A", done: true, description: "" }],
    });
    expect(p.roles.vorsitz).toBe("Lena");
    expect(p.roles.zeit).toBe("");
    expect(p.topics).toEqual([{ id: "x", text: "A", done: true, description: "" }]);
  });
});
