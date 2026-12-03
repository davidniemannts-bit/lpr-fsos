import { z } from "zod";

export const SURVEY_PROVIDERS = {
  jotform: "Jotform",
  microsoft: "Microsoft Forms",
  google: "Google Forms",
} as const;
export type SurveyProvider = keyof typeof SURVEY_PROVIDERS;
const PREFIX_V1 = "LPR_SURVEY_V1:";
const PREFIX_V2 = "LPR_SURVEY_V2:";
export const MAX_SURVEYS_PER_POST = 12;

export function resolveSurvey(raw: string, provider: SurveyProvider) {
  const input = raw.trim();
  const source = input.startsWith("<iframe")
    ? input.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]?.replaceAll("&amp;", "&")
    : input;
  if (!source || source.length > 700)
    throw new Error("Bitte einen gültigen Umfrage-Link oder iframe-Code eingeben.");
  const url = new URL(source);
  if (url.protocol !== "https:" || url.username || url.password || url.port)
    throw new Error("Nur sichere HTTPS-Umfrage-Links sind erlaubt.");
  const host = url.hostname;
  let embedUrl: string | null = null;
  if (
    provider === "google" &&
    host === "docs.google.com" &&
    /^\/forms\/d\/(?:e\/)?[a-zA-Z0-9_-]+\/viewform\/?$/.test(url.pathname)
  ) {
    url.search = "";
    url.searchParams.set("embedded", "true");
    embedUrl = url.href;
  } else if (
    provider === "google" &&
    host === "forms.gle" &&
    /^\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname)
  ) {
    url.search = "";
  } else if (
    provider === "jotform" &&
    ["form.jotform.com", "form.jotformeu.com", "www.jotform.com", "www.jotformeu.com"].includes(
      host,
    ) &&
    /^\/[0-9]{5,30}\/?$/.test(url.pathname)
  ) {
    url.search = "";
    embedUrl = url.href;
  } else if (
    provider === "microsoft" &&
    ["forms.office.com", "forms.microsoft.com", "forms.cloud.microsoft"].includes(host) &&
    (/^\/r\/[a-zA-Z0-9_-]+\/?$/i.test(url.pathname) ||
      (/^\/(?:Pages\/ResponsePage\.aspx|Pages\/ResponsePage|ResponsePage\.aspx)$/i.test(
        url.pathname,
      ) &&
        /^[a-zA-Z0-9_-]+$/.test(url.searchParams.get("id") ?? "")))
  ) {
    const id = url.searchParams.get("id");
    url.search = "";
    if (id) url.searchParams.set("id", id);
    url.searchParams.set("embed", "true");
    embedUrl = url.href;
  } else {
    throw new Error(
      `Bitte einen veröffentlichten Umfrage-Link von ${SURVEY_PROVIDERS[provider]} eingeben.`,
    );
  }
  url.hash = "";
  return { url: url.href, embedUrl: embedUrl ? url.href : null };
}

export const surveySchema = z
  .object({
    title: z.string().trim().min(1, "Bitte jeder Umfrage einen Titel geben.").max(120),
    description: z.string().trim().max(500),
    provider: z.enum(["jotform", "microsoft", "google"]),
    url: z.string().trim().min(1, "Bitte einen Umfrage-Link eingeben.").max(3000),
  })
  .superRefine((value, context) => {
    try {
      resolveSurvey(value.url, value.provider);
    } catch (error) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["url"],
        message: error instanceof Error ? error.message : "Ungültiger Umfrage-Link.",
      });
    }
  });
export type Survey = z.infer<typeof surveySchema>;

export const surveyNoteSchema = z.object({
  title: z.string().trim().min(1, "Bitte einen Titel für den Zettel eingeben.").max(120),
  surveys: z
    .array(surveySchema)
    .min(1, "Bitte mindestens eine Umfrage einfügen.")
    .max(MAX_SURVEYS_PER_POST, `Höchstens ${MAX_SURVEYS_PER_POST} Umfragen pro Zettel.`),
});
export type SurveyNote = z.infer<typeof surveyNoteSchema>;
export const saveSurveySchema = z.object({
  survey: surveyNoteSchema,
  id: z.string().uuid().optional(),
});

export function encodeSurvey(input: SurveyNote) {
  const value = surveyNoteSchema.parse(input);
  return (
    PREFIX_V2 +
    JSON.stringify({
      ...value,
      surveys: value.surveys.map((survey) => ({
        ...survey,
        url: resolveSurvey(survey.url, survey.provider).url,
      })),
    })
  );
}

export function decodeSurvey(body: string): SurveyNote | null {
  try {
    if (body.startsWith(PREFIX_V2)) {
      const result = surveyNoteSchema.safeParse(JSON.parse(body.slice(PREFIX_V2.length)));
      return result.success ? result.data : null;
    }
    if (body.startsWith(PREFIX_V1)) {
      const result = surveySchema.safeParse(JSON.parse(body.slice(PREFIX_V1.length)));
      return result.success ? { title: result.data.title, surveys: [result.data] } : null;
    }
    return null;
  } catch {
    return null;
  }
}
