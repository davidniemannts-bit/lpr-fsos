CREATE OR REPLACE FUNCTION public.is_primary_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id AND ur.role = 'admin'::public.app_role
    WHERE p.id = _user_id
      AND lower(p.username) = 'david.niemann'
  ) AND NOT public.is_banned(_user_id);
$$;

REVOKE ALL ON FUNCTION public.is_primary_admin(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.is_primary_admin(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.set_admin_role(_target uuid, _enabled boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_primary_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Nur david.niemann darf Adminrechte verwalten.';
  END IF;
  IF _target IS NULL OR _target = auth.uid() THEN
    RAISE EXCEPTION 'Das eigene Adminrecht kann hier nicht geändert werden.';
  END IF;

  IF _enabled THEN
    IF NOT EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = _target AND email_confirmed_at IS NOT NULL
    ) THEN
      RAISE EXCEPTION 'Nur freigegebene Konten können Adminrechte erhalten.';
    END IF;
    IF public.is_banned(_target) THEN
      RAISE EXCEPTION 'Entsperre das Konto, bevor du Adminrechte vergibst.';
    END IF;
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_target, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    DELETE FROM public.user_roles
    WHERE user_id = _target AND role = 'admin'::public.app_role;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.set_admin_role(uuid, boolean) FROM public;
GRANT EXECUTE ON FUNCTION public.set_admin_role(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.confirm_admin(_target uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.set_admin_role(_target, true);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_candidates()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id
  FROM public.profiles p
  JOIN public.editor_invites i ON i.username = lower(p.username)
  WHERE public.is_primary_admin(auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.user_roles_protect_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF old.role = 'admin'::public.app_role
     AND auth.uid() IS NOT NULL
     AND (NOT public.is_primary_admin(auth.uid()) OR old.user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Nur david.niemann darf anderen Adminrechte entziehen.';
  END IF;
  RETURN old;
END;
$$;

DROP POLICY IF EXISTS "Admin entzieht Redaktion" ON public.user_roles;
CREATE POLICY "Adminrechte nur durch Hauptadmin"
ON public.user_roles
FOR DELETE
TO authenticated
USING (
  public.is_admin(auth.uid())
  AND (
    role <> 'admin'::public.app_role
    OR (public.is_primary_admin(auth.uid()) AND user_id <> auth.uid())
  )
);

DROP POLICY IF EXISTS "Admin vergibt Redaktion" ON public.user_roles;
CREATE POLICY "Adminrechte nur durch Hauptadmin vergeben"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  (
    public.is_admin(auth.uid())
    AND role <> 'admin'::public.app_role
    AND NOT public.is_banned(user_id)
  )
  OR (
    public.is_primary_admin(auth.uid())
    AND role = 'admin'::public.app_role
    AND user_id <> auth.uid()
    AND NOT public.is_banned(user_id)
  )
);

COMMENT ON FUNCTION public.is_primary_admin(uuid) IS 'True only for the confirmed david.niemann account with an active admin role.';
COMMENT ON FUNCTION public.set_admin_role(uuid, boolean) IS 'Only david.niemann may grant or revoke another account''s admin role.';