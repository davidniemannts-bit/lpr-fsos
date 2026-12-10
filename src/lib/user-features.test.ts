import { describe, expect, it } from "vitest";
import { featureInput, resolveFeatures } from "./user-features";
describe("Individuelle Funktionen", () => {
  it("schaltet eine Funktion aus ohne andere zu ändern", () => {
    const rights = resolveFeatures(true, false, false, false, { surveys: false });
    expect(rights.surveys).toBe(false);
    expect(rights.posts).toBe(true);
  });
  it("erteilt Termine ohne weitere Redaktionsrechte", () => {
    const rights = resolveFeatures(true, false, false, false, { events: true });
    expect(rights.events).toBe(true);
    expect(rights.protocols).toBe(false);
    expect(rights.staff).toBe(false);
  });
  it("lässt geschützte Adminrechte unangetastet", () => {
    expect(resolveFeatures(true, true, false, false, { inbox: false }).inbox).toBe(true);
  });
  it("erteilt gesperrten oder unbestätigten Konten keine Funktionen", () => {
    expect(resolveFeatures(true, false, false, true, { staff: true }).staff).toBe(false);
    expect(resolveFeatures(false, false, false, false, { inbox: true }).inbox).toBe(false);
  });
  it("akzeptiert ausschließlich bekannte Funktionen und echte Schalterwerte", () => {
    expect(featureInput.safeParse({ id: "00000000-0000-4000-8000-000000000001", feature: "admin", on: true }).success).toBe(false);
    expect(featureInput.safeParse({ id: "00000000-0000-4000-8000-000000000001", feature: "posts", on: "false" }).success).toBe(false);
  });
});
