import { z } from "zod";

export const FEATURE_LABELS = {
  posts: "Eigene Zettel anpinnen und bearbeiten",
  surveys: "Eigene Umfragen einbinden und bearbeiten",
  events: "Termine verwalten",
  council: "Ratsliste verwalten",
  protocols: "Protokolle bearbeiten",
  inbox: "Posteingang nutzen",
  staff: "Mitarbeitenden-Chat nutzen",
} as const;
export type UserFeature = keyof typeof FEATURE_LABELS;
export const featureInput = z.object({ id: z.string().uuid(), feature: z.enum(["posts", "surveys", "events", "council", "protocols", "inbox", "staff"]), on: z.boolean() });
export const featureRightsSchema = z.object({ posts: z.boolean(), surveys: z.boolean(), events: z.boolean(), council: z.boolean(), protocols: z.boolean(), inbox: z.boolean(), staff: z.boolean() });
export type FeatureRights = z.infer<typeof featureRightsSchema>;
export const NO_FEATURES: FeatureRights = { posts: false, surveys: false, events: false, council: false, protocols: false, inbox: false, staff: false };
export function featureDefaults(lpr: boolean, admin: boolean, editor: boolean, banned: boolean): FeatureRights {
  const member = !banned && (lpr || admin);
  const edit = member && (admin || editor);
  return { posts: member, surveys: member, events: edit, council: edit, protocols: edit, inbox: member, staff: edit };
}
export function resolveFeatures(lpr: boolean, admin: boolean, editor: boolean, banned: boolean, overrides: Partial<FeatureRights>): FeatureRights {
  const defaults = featureDefaults(lpr, admin, editor, banned);
  return banned || admin || !lpr ? defaults : { ...defaults, ...overrides };
}
