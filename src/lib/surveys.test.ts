import { describe, expect, it } from "vitest";
import { decodeSurvey, encodeSurvey, resolveSurvey, surveySchema } from "./surveys";

describe("Umfrage-Einbindungen", () => {
  it("bindet Google Forms ein", () => {
    expect(resolveSurvey("https://docs.google.com/forms/d/e/abc123/viewform?usp=sharing", "google").embedUrl).toBe("https://docs.google.com/forms/d/e/abc123/viewform?embedded=true");
  });
  it("bindet Microsoft Forms ein", () => {
    expect(resolveSurvey("https://forms.office.com/Pages/ResponsePage.aspx?id=abc_123", "microsoft").embedUrl).toBe("https://forms.office.com/Pages/ResponsePage.aspx?id=abc_123&embed=true");
  });
  it("unterstützt Microsofts neue Adresse", () => {
    expect(resolveSurvey("https://forms.cloud.microsoft/r/abc123", "microsoft").embedUrl).toBe("https://forms.cloud.microsoft/r/abc123?embed=true");
  });
  it("bindet Jotform ohne fremde Scripts ein", () => {
    expect(resolveSurvey('<iframe src="https://form.jotform.com/123456789012345"></iframe><script>alert(1)</script>', "jotform").embedUrl).toBe("https://form.jotform.com/123456789012345");
  });
  it("bietet kurze Google-Links nur zum Öffnen an", () => {
    expect(resolveSurvey("https://forms.gle/abc123", "google").embedUrl).toBeNull();
  });
  it.each(["javascript:alert(1)", "http://form.jotform.com/123456", "https://form.jotform.com.evil.test/123456", "https://user:pass@form.jotform.com/123456", "https://form.jotform.com:444/123456", "https://form.jotform.com/account", "https://docs.google.com/forms/d/abc/edit"]) ("verwirft unsichere oder fremde URLs: %s", (url) => {
    expect(surveySchema.safeParse({ title: "Umfrage", description: "", provider: "jotform", url }).success).toBe(false);
  });
  it("erhält Umfragen beim Speichern und Lesen", () => {
    const survey = { title: "Schulhof", description: "Deine Meinung", provider: "jotform" as const, url: "https://form.jotform.com/123456789012345" };
    expect(decodeSurvey(encodeSurvey(survey))).toEqual(survey);
    expect(decodeSurvey("Ein normaler Zettel")).toBeNull();
  });
  it("begrenzt Titel und Beschreibung", () => {
    expect(surveySchema.safeParse({ title: "x".repeat(121), description: "", provider: "google", url: "https://forms.gle/abc" }).success).toBe(false);
    expect(surveySchema.safeParse({ title: "Titel", description: "x".repeat(501), provider: "google", url: "https://forms.gle/abc" }).success).toBe(false);
  });
});