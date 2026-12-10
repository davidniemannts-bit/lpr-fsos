import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Ban,
  Check,
  Crown,
  KeyRound,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import {
  approveUser,
  banUser,
  confirmAdmin,
  deleteUser,
  listUsers,
  renameUser,
  setEditor,
  setUserPassword,
  unbanUser,
  setUserFeature,
  type AdminUser,
} from "@/lib/admin.functions";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";
import { FEATURE_LABELS, type UserFeature } from "@/lib/user-features";
import { cn } from "@/lib/utils";

type Filter = "alle" | "warten" | "gesperrt" | "admins";
const FILTERS: Record<Filter, string> = {
  alle: "Alle",
  warten: "Wartet auf Freigabe",
  gesperrt: "Gesperrt",
  admins: "Admins",
};

export function UsersPanel() {
  const fetchUsers = useServerFn(listUsers);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetchUsers(),
  });
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("alle");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((u) => {
      if (filter === "warten" && u.approved) return false;
      if (filter === "gesperrt" && !u.banned) return false;
      if (filter === "admins" && !u.isAdmin) return false;
      return !s || u.username.includes(s) || u.displayName.toLowerCase().includes(s);
    });
  }, [data, q, filter]);

  const waiting = data?.filter((u) => !u.approved).length ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name oder Benutzername suchen"
            className="pl-9"
          />
        </div>
        <p className="text-sm font-semibold text-ink-soft">
          {data ? `${data.length} Konten${waiting ? ` · ${waiting} warten auf Freigabe` : ""}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-bold transition-colors",
              filter === f
                ? "border-ink bg-ink text-note-paper"
                : "border-border bg-card hover:bg-secondary",
            )}
          >
            {FILTERS[f]}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-sm text-ink-soft">Lade Benutzer …</p>}
      {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
      {data && list.length === 0 && <p className="text-sm text-ink-soft">Keine Treffer.</p>}

      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((u) => (
          <UserCard key={u.id} user={u} />
        ))}
      </ul>
    </div>
  );
}

function useAction<T>(fn: (args: { data: T }) => Promise<unknown>, done: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: T) => fn({ data }),
    onSuccess: () => {
      toast.success(done);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["board"] });
    },
    onError: (e: Error) => toast.error("Das hat nicht geklappt", { description: e.message }),
  });
}

function UserCard({ user: u }: { user: AdminUser }) {
  const { isPrimaryAdmin } = useAuth();
  const feature = useAction<{ id: string; feature: UserFeature; on: boolean }>(setUserFeature, "Funktion geändert");
  const approve = useAction<{ id: string }>(approveUser, "Konto freigegeben");
  const ban = useAction<{ id: string; reason?: string | undefined }>(banUser, "Konto gesperrt");
  const unban = useAction<{ id: string }>(unbanUser, "Sperre aufgehoben");
  const remove = useAction<{ id: string }>(deleteUser, "Konto gelöscht");
  const editor = useAction<{ id: string; on: boolean }>(setEditor, "Rechte geändert");
  const admin = useAction<{ id: string }>(confirmAdmin, "Adminrechte bestätigt");
  const password = useAction<{ id: string; password: string }>(
    setUserPassword,
    "Neues Passwort gesetzt",
  );
  const rename = useAction<{ id: string; displayName: string }>(renameUser, "Name geändert");
  const protectedAdmin = u.isAdmin && !u.isSelf;
  const busy = [approve, ban, unban, remove, editor, admin, password, rename, feature].some(
    (m) => m.isPending,
  );

  return (
    <li
      className={cn(
        "rounded-xl border border-border bg-card p-4 shadow-sm",
        u.banned && "opacity-75",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-extrabold leading-tight">
            {u.displayName || u.username}
          </p>
          <p className="truncate text-sm text-ink-soft">
            @{u.username || "—"}
            {u.isSelf && " · du"}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {u.isAdmin && (
            <Badge className="gap-1">
              <Crown className="size-3" /> Admin
            </Badge>
          )}
          {!u.isAdmin && u.isEditor && <Badge variant="secondary">Redaktion</Badge>}
          {u.banned && <Badge variant="destructive">Gesperrt</Badge>}
          {!u.approved && (
            <Badge variant="outline" className="border-pin text-pin">
              Wartet auf Freigabe
            </Badge>
          )}
        </div>
      </div>
      <p className="mt-2 text-xs text-ink-soft">
        Seit {formatDateTime(u.createdAt)}
        {u.lastSignInAt
          ? ` · zuletzt da ${formatDateTime(u.lastSignInAt)}`
          : " · noch nie angemeldet"}
      </p>
      {u.banned && u.banReason && (
        <p className="mt-1 text-xs text-destructive">Grund: {u.banReason}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {!u.approved && (
          <Button size="sm" onClick={() => approve.mutate({ id: u.id })} disabled={busy}>
            <Check /> Freigeben
          </Button>
        )}
        {u.adminCandidate && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy || !u.approved}
            title={u.approved ? undefined : "Erst freigeben"}
            onClick={() => {
              if (
                confirm(
                  `Ist das wirklich das Konto von ${u.displayName}? Adminrechte können später nicht mehr entzogen werden.`,
                )
              ) {
                admin.mutate({ id: u.id });
              }
            }}
          >
            <ShieldCheck /> Als Admin bestätigen
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => {
            const n = prompt("Neuer angezeigter Name:", u.displayName);
            if (n?.trim()) rename.mutate({ id: u.id, displayName: n.trim() });
          }}
        >
          <Pencil /> Name
        </Button>
        {!protectedAdmin && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => {
              const p = prompt(`Neues Passwort für ${u.username} (mind. 6 Zeichen):`);
              if (p) password.mutate({ id: u.id, password: p });
            }}
          >
            <KeyRound /> Passwort
          </Button>
        )}
        {!u.isAdmin && !u.isSelf && (
          <>
            {u.banned ? (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => unban.mutate({ id: u.id })}
              >
                <Undo2 /> Entsperren
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  const reason = prompt(`Warum wird ${u.username} gesperrt? (optional)`);
                  if (reason !== null) ban.mutate({ id: u.id, reason });
                }}
              >
                <Ban /> Sperren
              </Button>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="ghost" className="text-destructive" disabled={busy}>
                  <Trash2 /> Löschen
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-note-paper">
                <AlertDialogHeader>
                  <AlertDialogTitle>{u.username} endgültig löschen?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Das Konto wird entfernt und kann sich nicht mehr anmelden. Seine Zettel bleiben
                    am Brett, bis du sie abhängst.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                  <AlertDialogAction onClick={() => remove.mutate({ id: u.id })}>
                    Löschen
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>

      {!u.isAdmin && (
        <label className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
          <span>
            <span className="font-semibold">Redaktion</span>
            <span className="block text-xs text-ink-soft">
              Termine, Rat und Protokolle bearbeiten
            </span>
          </span>
          <Switch
            checked={u.isEditor}
            disabled={busy || u.banned}
            onCheckedChange={(on) => editor.mutate({ id: u.id, on })}
          />
        </label>
      )}
      {!u.isAdmin && (
        <fieldset className="mt-4 space-y-2 border-t border-border pt-3" disabled={busy || u.banned || !u.approved || !isPrimaryAdmin || u.isSelf}>
          <legend className="text-sm font-semibold">Einzelne Funktionen</legend>
          {(Object.keys(FEATURE_LABELS) as UserFeature[]).map((key) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0">{FEATURE_LABELS[key]}</span>
              <Switch aria-label={FEATURE_LABELS[key]} checked={u.features[key]} onCheckedChange={(on) => feature.mutate({ id: u.id, feature: key, on })} />
            </label>
          ))}
          {!isPrimaryAdmin && <p className="text-xs text-ink-soft">Nur david.niemann kann diese Funktionen ändern.</p>}
        </fieldset>
      )}
      {protectedAdmin && (
        <p className="mt-3 rounded-lg bg-secondary px-3 py-2 text-xs text-ink-soft">
          Volle Adminrechte – geschützt. Kein Admin kann diese Rechte einschränken.
        </p>
      )}
    </li>
  );
}
