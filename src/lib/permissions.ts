// Gemeinsame Rechte-Regeln. Die Datenbank prüft dieselben Regeln noch einmal auf dem Server.
export type Viewer = { userId: string | null; isAdmin: boolean; isBanned: boolean };

/** Bearbeiten/Löschen eines Beitrags: nur der/die Ersteller:in – oder ein Admin. */
export function canManagePost(viewer: Viewer, post: { created_by: string | null }) {
  if (!viewer.userId) return false;
  if (viewer.isAdmin) return true;
  if (viewer.isBanned) return false;
  return post.created_by !== null && post.created_by === viewer.userId;
}

/** Nur Admins dürfen Beiträge als „Wichtig“ markieren. */
export function canMarkImportant(viewer: Viewer) {
  return viewer.isAdmin;
}

/**
 * Sperren, löschen, Passwort setzen, Rechte ändern: nur Admins – und niemals gegenüber einem Admin.
 * Ausnahme: das eigene Passwort.
 */
export function canRestrictUser(
  actor: { userId: string; isAdmin: boolean },
  target: { id: string; isAdmin: boolean },
  action: "ban" | "delete" | "password" | "editor",
) {
  if (!actor.isAdmin) return false;
  if (action === "password" && target.id === actor.userId) return true;
  if (target.id === actor.userId) return false;
  return !target.isAdmin;
}

/** Adminrollen verwaltet ausschließlich der serverseitig bestätigte Hauptadmin. */
export function canChangeAdminRole(
  actor: { userId: string; isPrimaryAdmin: boolean },
  target: { id: string; approved: boolean; banned: boolean },
) {
  return actor.isPrimaryAdmin && actor.userId !== target.id && target.approved && !target.banned;
}
