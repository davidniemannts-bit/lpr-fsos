import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

import { featureRightsSchema, NO_FEATURES, type FeatureRights } from "./user-features";

type AuthState = {
  features: FeatureRights;
  user: User | null;
  isLpr: boolean;
  /** Admin (fest an das Konto gebunden, von der Datenbank geprüft). */
  isAdmin: boolean;
  /** Nur david.niemann: darf Adminrollen anderer Konten verwalten. */
  isPrimaryAdmin: boolean;
  isBanned: boolean;
  /** Darf Termine, Rat und Protokolle bearbeiten (Admin oder Redaktion). */
  canEdit: boolean;
  /** Darf eigene Zettel anpinnen. */
  canPost: boolean;
  ready: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const NONE = {
  features: NO_FEATURES,
  isLpr: false,
  isAdmin: false,
  isPrimaryAdmin: false,
  isBanned: false,
  canEdit: false,
  canPost: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [rights, setRights] = useState(NONE);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;

    async function load(u: User | null) {
      if (!active) return;
      setReady(false);
      setUser(u);
      if (u) {
        const args = { _user_id: u.id };
        const [lpr, admin, primaryAdmin, banned, edit, post, features] = await Promise.all([
          supabase.rpc("is_lpr", args),
          supabase.rpc("is_admin", args),
          supabase.rpc("is_primary_admin", args),
          supabase.rpc("is_banned", args),
          supabase.rpc("can_edit", args),
          supabase.rpc("can_post", args),
          supabase.rpc("get_user_features", args),
        ]);
        if (active) {
          const parsed = featureRightsSchema.safeParse(features.data);
          setRights({
            features: parsed.success ? parsed.data : NO_FEATURES,
            isLpr: Boolean(lpr.data),
            isAdmin: Boolean(admin.data),
            isPrimaryAdmin: Boolean(primaryAdmin.data),
            isBanned: Boolean(banned.data),
            canEdit: Boolean(edit.data),
            canPost: Boolean(post.data),
          });
        }
      } else {
        setRights(NONE);
      }
      if (active) setReady(true);
    }

    supabase.auth.getUser().then(({ data }) => load(data.user ?? null));

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Supabase-Aufrufe nicht direkt im Listener ausführen
      setTimeout(() => load(session?.user ?? null), 0);
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [router, queryClient]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const refresh = async () => {
      const { data } = await supabase.rpc("get_user_features", { _user_id: user.id });
      const parsed = featureRightsSchema.safeParse(data);
      if (active && parsed.success) setRights((previous) => ({ ...previous, features: parsed.data }));
    };
    const interval = setInterval(() => void refresh(), 10000);
    return () => { active = false; clearInterval(interval); };
  }, [user?.id]);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  return (
    <AuthContext.Provider value={{ user, ...rights, ready, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth muss innerhalb von AuthProvider verwendet werden");
  return ctx;
}
