// Anmeldung ohne echte E-Mail: der Benutzername wird intern auf eine feste Pseudo-Adresse abgebildet.
export const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/;

export function normalizeUsername(raw: string) {
  return raw.trim().toLowerCase();
}

export function usernameToEmail(username: string) {
  return `${normalizeUsername(username)}@lpr-friedensschule.app`;
}
