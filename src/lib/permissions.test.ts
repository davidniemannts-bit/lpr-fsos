import { describe, expect, it } from "vitest";
import { canManagePost, canMarkImportant, canRestrictUser } from "./permissions";
import { loginEmailsFor, usernameToEmail } from "./username";

const me = { userId: "me", isAdmin: false, isBanned: false };
const friend = { userId: "friend", isAdmin: false, isBanned: false };
const admin = { userId: "admin1", isAdmin: true, isBanned: false };

describe("Beiträge", () => {
  it("eigene Beiträge darf man bearbeiten und löschen", () => {
    expect(canManagePost(me, { created_by: "me" })).toBe(true);
  });
  it("Beiträge vom Freund darf man nicht anfassen – und umgekehrt", () => {
    expect(canManagePost(me, { created_by: "friend" })).toBe(false);
    expect(canManagePost(friend, { created_by: "me" })).toBe(false);
  });
  it("Admins dürfen alle Beiträge bearbeiten und löschen", () => {
    expect(canManagePost(admin, { created_by: "me" })).toBe(true);
    expect(canManagePost(admin, { created_by: null })).toBe(true);
  });
  it("gesperrte und abgemeldete Personen dürfen nichts", () => {
    expect(canManagePost({ ...me, isBanned: true }, { created_by: "me" })).toBe(false);
    expect(
      canManagePost({ userId: null, isAdmin: false, isBanned: false }, { created_by: null }),
    ).toBe(false);
  });
  it("nur Admins markieren als wichtig", () => {
    expect(canMarkImportant(me)).toBe(false);
    expect(canMarkImportant(admin)).toBe(true);
  });
});

describe("Benutzerverwaltung", () => {
  const a1 = { userId: "admin1", isAdmin: true };
  it("Admins können normale Benutzer sperren und löschen", () => {
    expect(canRestrictUser(a1, { id: "me", isAdmin: false }, "ban")).toBe(true);
    expect(canRestrictUser(a1, { id: "me", isAdmin: false }, "delete")).toBe(true);
  });
  it("kein Admin kann einen anderen Admin einschränken", () => {
    for (const action of ["ban", "delete", "password", "editor"] as const) {
      expect(canRestrictUser(a1, { id: "admin2", isAdmin: true }, action)).toBe(false);
    }
  });
  it("normale Benutzer können niemanden einschränken", () => {
    expect(
      canRestrictUser({ userId: "me", isAdmin: false }, { id: "friend", isAdmin: false }, "ban"),
    ).toBe(false);
  });
});

describe("Freigabe-Postfach", () => {
  it("der Code jeder Registrierung geht an niemann.david@outlook.de", () => {
    expect(usernameToEmail("Lena.M")).toBe("niemann.david+lena.m@outlook.de");
  });
  it("Anmeldung probiert neue und alte Adresse", () => {
    expect(loginEmailsFor("tim")).toEqual([
      "niemann.david+tim@outlook.de",
      "tim@lpr-friedensschule.app",
    ]);
  });
});
