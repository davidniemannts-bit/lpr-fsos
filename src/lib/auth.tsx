import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AuthState = {
  user: User | null;
  isLpr: boolean;
  /** Darf Brett und Protokolle bearbeiten (freigeschaltete Redaktion). */
  canEdit: boolean;
  ready: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLpr, setIsLpr] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;

    async function load(u: User | null) {
      if (!active) return;
      setUser(u);
      if (u) {
        const [lpr, edit] = await Promise.all([
          supabase.rpc("is_lpr", { _user_id: u.id }),
          supabase.rpc("can_edit", { _user_id: u.id }),
        ]);
        if (active) {
          setIsLpr(Boolean(lpr.data));
          setCanEdit(Boolean(edit.data));
        }
      } else {
        setIsLpr(false);
        setCanEdit(false);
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

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  return (
    <AuthContext.Provider value={{ user, isLpr, canEdit, ready, signOut }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth muss innerhalb von AuthProvider verwendet werden");
  return ctx;
}
