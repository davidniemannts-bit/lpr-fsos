import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { featureInput, resolveFeatures, type FeatureRights, type UserFeature } from "./user-features";
import { canRestrictUser } from "./permissions";
import { USERNAME_PATTERN, normalizeUsername, usernameToEmail } from "./username";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };

// Jede Admin-Aktion prüft zuerst auf dem Server, ob das angemeldete Konto wirklich Admin ist.
async function assertAdmin(ctx: Ctx) {
  const { data, error } = await ctx.supabase.rpc("is_admin", { _user_id: ctx.userId });
  if (error || !data) throw new Error("Nur Administrator:innen dürfen das.");
}

async function assertMayRestrict(
  ctx: Ctx,
  targetId: string,
  action: "ban" | "delete" | "password" | "editor",
) {
  await assertAdmin(ctx);
  const { data: targetIsAdmin } = await ctx.supabase.rpc("is_admin", { _user_id: targetId });
  if (
    !canRestrictUser(
      { userId: ctx.userId, isAdmin: true },
      { id: targetId, isAdmin: Boolean(targetIsAdmin) },
      action,
    )
  ) {
    throw new Error(
      targetId === ctx.userId
        ? "Das geht nicht mit deinem eigenen Konto."
        : "Administrator:innen können sich gegenseitig nicht einschränken.",
    );
  }
}

const idInput = (input: { id: string }) => {
  if (typeof input?.id !== "string" || input.id.length < 10) throw new Error("Ungültiges Konto.");
  return { id: input.id };
};

export type AdminUser = {
  id: string;
  username: string;
  displayName: string;
  createdAt: string;
  lastSignInAt: string | null;
  approved: boolean;
  isAdmin: boolean;
  isEditor: boolean;
  banned: boolean;
  banReason: string;
  adminCandidate: boolean;
  isSelf: boolean;
  features: FeatureRights;
};

export const listUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminUser[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [authUsers, profiles, roles, bans, candidates, featureRows] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ perPage: 1000 }),
      context.supabase.from("profiles").select("id, username, display_name, lpr_confirmed"),
      context.supabase.from("user_roles").select("user_id, role"),
      context.supabase.from("user_bans").select("user_id, reason"),
      context.supabase.rpc("admin_candidates"),
      context.supabase.from("user_feature_permissions").select("user_id, feature, enabled").limit(10000),
    ]);
    const error = authUsers.error ?? profiles.error ?? roles.error ?? bans.error ?? candidates.error ?? featureRows.error;
    if (error) throw new Error(error.message);
    const profileById = new Map((profiles.data ?? []).map((p) => [p.id, p]));
    const banById = new Map((bans.data ?? []).map((b) => [b.user_id, b.reason]));
    const candidateIds = new Set((candidates.data as string[] | null) ?? []);
    const rolesOf = (id: string) =>
      (roles.data ?? []).filter((r) => r.user_id === id).map((r) => r.role as string);

    return authUsers.data.users
      .map((u) => {
        const p = profileById.get(u.id);
        const r = rolesOf(u.id);
        return {
          id: u.id,
          username: p?.username ?? "",
          displayName: p?.display_name ?? "",
          createdAt: u.created_at,
          lastSignInAt: u.last_sign_in_at ?? null,
          approved: Boolean(u.email_confirmed_at),
          isAdmin: r.includes("admin"),
          isEditor: r.includes("rat"),
          banned: banById.has(u.id),
          banReason: banById.get(u.id) ?? "",
          adminCandidate: candidateIds.has(u.id) && !r.includes("admin"),
          isSelf: u.id === context.userId,
          features: resolveFeatures(Boolean(p?.lpr_confirmed), r.includes("admin"), r.includes("rat"), banById.has(u.id), Object.fromEntries((featureRows.data ?? []).filter((row) => row.user_id === u.id).map((row) => [row.feature, row.enabled])) as Partial<FeatureRights>),
        };
      })
      .sort(
        (a, b) => Number(a.approved) - Number(b.approved) || a.username.localeCompare(b.username),
      );
  });

export const approveUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, {
      email_confirm: true,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const createUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { username: string; displayName: string; password: string; editor: boolean }) => {
      const username = normalizeUsername(String(input?.username ?? ""));
      if (!USERNAME_PATTERN.test(username))
        throw new Error("Benutzername: 3–30 Zeichen, nur a–z, Zahlen, Punkt, Strich.");
      const password = String(input?.password ?? "");
      if (password.length < 6) throw new Error("Das Passwort braucht mindestens 6 Zeichen.");
      const displayName =
        String(input?.displayName ?? "")
          .trim()
          .slice(0, 40) || username;
      return { username, displayName, password, editor: Boolean(input?.editor) };
    },
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: usernameToEmail(data.username),
      password: data.password,
      email_confirm: true,
      user_metadata: {
        username: data.username,
        display_name: data.displayName,
        lpr_confirmed: true,
      },
      app_metadata: { created_by_admin: true },
    });
    if (error) {
      throw new Error(
        /already|exists|Database error/i.test(error.message)
          ? "Diesen Benutzernamen gibt es schon."
          : error.message,
      );
    }
    if (data.editor && created.user) {
      await context.supabase.from("user_roles").insert({ user_id: created.user.id, role: "rat" });
    }
    return { ok: true };
  });

export const banUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; reason?: string | undefined }) => ({
    ...idInput(input),
    reason: String(input?.reason ?? "")
      .trim()
      .slice(0, 200),
  }))
  .handler(async ({ data, context }) => {
    await assertMayRestrict(context, data.id, "ban");
    const { error } = await context.supabase
      .from("user_bans")
      .upsert({ user_id: data.id, reason: data.reason });
    if (error) throw new Error(error.message);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.updateUserById(data.id, { ban_duration: "876000h" });
    return { ok: true };
  });

export const unbanUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("user_bans").delete().eq("user_id", data.id);
    if (error) throw new Error(error.message);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.updateUserById(data.id, { ban_duration: "none" });
    return { ok: true };
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertMayRestrict(context, data.id, "delete");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setUserPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; password: string }) => {
    const password = String(input?.password ?? "");
    if (password.length < 6) throw new Error("Das Passwort braucht mindestens 6 Zeichen.");
    return { ...idInput(input), password };
  })
  .handler(async ({ data, context }) => {
    await assertMayRestrict(context, data.id, "password");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, {
      password: data.password,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setEditor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; on: boolean }) => ({
    ...idInput(input),
    on: Boolean(input?.on),
  }))
  .handler(async ({ data, context }) => {
    await assertMayRestrict(context, data.id, "editor");
    const res = data.on
      ? await context.supabase
          .from("user_roles")
          .upsert({ user_id: data.id, role: "rat" }, { onConflict: "user_id,role" })
      : await context.supabase.from("user_roles").delete().eq("user_id", data.id).eq("role", "rat");
    if (res.error) throw new Error(res.error.message);
    return { ok: true };
  });

export const confirmAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.rpc("confirm_admin", { _target: data.id });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; on: boolean }) => ({
    ...idInput(input),
    on: Boolean(input?.on),
  }))
  .handler(async ({ data, context }) => {
    const { data: allowed, error: accessError } = await context.supabase.rpc("is_primary_admin", {
      _user_id: context.userId,
    });
    if (accessError || !allowed) throw new Error("Nur david.niemann darf Adminrechte verwalten.");
    const { error } = await context.supabase.rpc("set_admin_role", {
      _target: data.id,
      _enabled: data.on,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const renameUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; displayName: string }) => {
    const displayName = String(input?.displayName ?? "")
      .trim()
      .slice(0, 40);
    if (!displayName) throw new Error("Bitte einen Namen eingeben.");
    return { ...idInput(input), displayName };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("profiles")
      .update({ display_name: data.displayName })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setUserFeature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; feature: UserFeature; on: boolean }) => featureInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("set_user_feature", { _target: data.id, _feature: data.feature, _enabled: data.on });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
