// Anmeldung mit Benutzername: intern wird jeder Name auf eine feste Adresse abgebildet.
// Neue Konten: Plus-Adresse im Postfach des Admins, damit jeder Bestätigungs-Code dort ankommt.
export const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/;
export const APPROVAL_INBOX = "niemann.david@outlook.de";

export function normalizeUsername(raw: string) {
  return raw.trim().toLowerCase();
}

/** Adresse für neue Konten – der Code landet im Freigabe-Postfach. */
export function usernameToEmail(username: string) {
  const [local, domain] = APPROVAL_INBOX.split("@");
  return `${local}+${normalizeUsername(username)}@${domain}`;
}

/** Adresse älterer Konten (vor der Code-Bestätigung angelegt). */
export function legacyUsernameEmail(username: string) {
  return `${normalizeUsername(username)}@lpr-friedensschule.app`;
}

/** Alle Adressen, unter denen ein Benutzername angemeldet sein kann – neue zuerst. */
export function loginEmailsFor(input: string) {
  const v = input.trim();
  if (v.includes("@")) return [v.toLowerCase()];
  return [usernameToEmail(v), legacyUsernameEmail(v)];
}
