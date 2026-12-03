import { describe, expect, it } from "vitest";
import {
  decodeSurvey,
  encodeSurvey,
  MAX_SURVEYS_PER_POST,
  resolveSurvey,
  surveyNoteSchema,
  surveySchema,
  type SurveyNote,
} from "./surveys";

describe("Umfrage-Einbindungen", () => {
  it("bindet Google Forms ein", () => {
    expect(
      resolveSurvey("https://docs.google.com/forms/d/e/abc123/viewform?usp=sharing", "google")
        .embedUrl,
    ).toBe("https://docs.google.com/forms/d/e/abc123/viewform?embedded=true");
  });
  it("bindet Microsoft Forms ein", () => {
    expect(
      resolveSurvey("https://forms.office.com/Pages/ResponsePage.aspx?id=abc_123", "microsoft")
        .embedUrl,
    ).toBe("https://forms.office.com/Pages/ResponsePage.aspx?id=abc_123&embed=true");
  });
  it("unterstützt Microsofts neue Adresse", () => {
    expect(resolveSurvey("https://forms.cloud.microsoft/r/abc123", "microsoft").embedUrl).toBe(
      "https://forms.cloud.microsoft/r/abc123?embed=true",
    );
  });
  it("bindet Jotform ohne fremde Scripts ein", () => {
    expect(
      resolveSurvey(
        '<iframe src="https://form.jotform.com/123456789012345"></iframe><script>alert(1)</script>',
        "jotform",
      ).embedUrl,
    ).toBe("https://form.jotform.com/123456789012345");
  });
  it("bietet kurze Google-Links nur zum Öffnen an", () => {
    expect(resolveSurvey("https://forms.gle/abc123", "google").embedUrl).toBeNull();
  });
  it.each([
    "javascript:alert(1)",
    "http://form.jotform.com/123456",
    "https://form.jotform.com.evil.test/123456",
    "https://user:pass@form.jotform.com/123456",
    "https://form.jotform.com:444/123456",
    "https://form.jotform.com/account",
    "https://docs.google.com/forms/d/abc/edit",
  ])("verwirft unsichere oder fremde URLs: %s", (url) => {
    expect(
      surveySchema.safeParse({ title: "Umfrage", description: "", provider: "jotform", url })
        .success,
    ).toBe(false);
  });
  it("erhält mehrere Umfragen auf einem Zettel beim Speichern und Lesen", () => {
    const note: SurveyNote = {
      title: "Unsere Abstimmungen",
      surveys: [
        {
          title: "Schulhof",
          description: "Deine Meinung",
          provider: "jotform",
          url: "https://form.jotform.com/123456789012345",
        },
        {
          title: "Pausenangebot",
          description: "",
          provider: "google",
          url: "https://forms.gle/abc123",
        },
      ],
    };
    expect(decodeSurvey(encodeSurvey(note))).toEqual(note);
    expect(decodeSurvey("Ein normaler Zettel")).toBeNull();
  });
  it("liest bisherige Zettel mit einer Umfrage weiter", () => {
    const survey = {
      title: "Schulhof",
      description: "Deine Meinung",
      provider: "jotform",
      url: "https://form.jotform.com/123456789012345",
    };
    const legacy = "LPR_SURVEY_V1:" + JSON.stringify(survey);
    expect(decodeSurvey(legacy)).toEqual({ title: "Schulhof", surveys: [survey] });
  });
  it("verlangt mindestens eine und begrenzt die Zahl der Umfragen", () => {
    const survey = {
      title: "Schulhof",
      description: "",
      provider: "jotform" as const,
      url: "https://form.jotform.com/123456789012345",
    };
    expect(surveyNoteSchema.safeParse({ title: "Leer", surveys: [] }).success).toBe(false);
    expect(
      surveyNoteSchema.safeParse({
        title: "Zu viele",
        surveys: Array(MAX_SURVEYS_PER_POST + 1).fill(survey),
      }).success,
    ).toBe(false);
  });
  it("begrenzt Titel und Beschreibung", () => {
    expect(
      surveySchema.safeParse({
        title: "x".repeat(121),
        description: "",
        provider: "google",
        url: "https://forms.gle/abc",
      }).success,
    ).toBe(false);
    expect(
      surveySchema.safeParse({
        title: "Titel",
        description: "x".repeat(501),
        provider: "google",
        url: "https://forms.gle/abc",
      }).success,
    ).toBe(false);
  });
});
