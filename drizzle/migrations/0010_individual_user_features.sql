CREATE TABLE public.user_feature_permissions (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 feature text NOT NULL CHECK (feature IN ('posts','surveys','events','council','protocols','inbox','staff')),
 enabled boolean NOT NULL,
 PRIMARY KEY (user_id, feature)
);
GRANT SELECT ON public.user_feature_permissions TO authenticated;
GRANT ALL ON public.user_feature_permissions TO service_role;
ALTER TABLE public.user_feature_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own features or admin reads" ON public.user_feature_permissions FOR SELECT TO authenticated USING (user_id = (select auth.uid()) OR (select public.is_admin((select auth.uid()))));

CREATE FUNCTION public.has_user_feature(_user_id uuid, _feature text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE
 WHEN _feature NOT IN ('posts','surveys','events','council','protocols','inbox','staff') OR _user_id IS NULL OR public.is_banned(_user_id) THEN false
 WHEN public.is_admin(_user_id) THEN true
 WHEN NOT public.is_lpr(_user_id) THEN false
 ELSE coalesce((SELECT enabled FROM public.user_feature_permissions WHERE user_id=_user_id AND feature=_feature), CASE WHEN _feature IN ('posts','surveys','inbox') THEN true ELSE public.can_edit(_user_id) END)
 END
$$;
REVOKE ALL ON FUNCTION public.has_user_feature(uuid,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_user_feature(uuid,text) TO authenticated,service_role;

CREATE FUNCTION public.get_user_features(_user_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb;
BEGIN
 IF auth.uid() IS NULL OR (auth.uid() <> _user_id AND NOT public.is_admin(auth.uid())) THEN RAISE EXCEPTION 'Keine Berechtigung.'; END IF;
 SELECT jsonb_object_agg(f, public.has_user_feature(_user_id,f)) INTO result FROM unnest(ARRAY['posts','surveys','events','council','protocols','inbox','staff']) f;
 RETURN result;
END
$$;
REVOKE ALL ON FUNCTION public.get_user_features(uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.get_user_features(uuid) TO authenticated,service_role;

CREATE FUNCTION public.set_user_feature(_target uuid,_feature text,_enabled boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.is_primary_admin(auth.uid()) THEN RAISE EXCEPTION 'Nur david.niemann darf individuelle Funktionen verwalten.'; END IF;
 IF _target=auth.uid() OR public.is_admin(_target) THEN RAISE EXCEPTION 'Admin-Konten bleiben geschützt.'; END IF;
 IF NOT public.is_lpr(_target) OR public.is_banned(_target) OR _enabled IS NULL THEN RAISE EXCEPTION 'Nur bestätigte, nicht gesperrte Konten.'; END IF;
 INSERT INTO public.user_feature_permissions(user_id,feature,enabled) VALUES (_target,_feature,_enabled) ON CONFLICT(user_id,feature) DO UPDATE SET enabled=excluded.enabled;
END
$$;
REVOKE ALL ON FUNCTION public.set_user_feature(uuid,text,boolean) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.set_user_feature(uuid,text,boolean) TO authenticated,service_role;

ALTER POLICY "Angemeldete pinnen eigene Zettel" ON public.posts WITH CHECK (created_by=(select auth.uid()) AND (select public.can_post((select auth.uid()))) AND public.has_user_feature((select auth.uid()),CASE WHEN body LIKE 'LPR\_SURVEY\_V%:%' ESCAPE '\' THEN 'surveys' ELSE 'posts' END));
ALTER POLICY "Eigene Zettel oder Admin ändern" ON public.posts USING ((select public.is_admin((select auth.uid()))) OR (created_by=(select auth.uid()) AND public.has_user_feature((select auth.uid()),CASE WHEN body LIKE 'LPR\_SURVEY\_V%:%' ESCAPE '\' THEN 'surveys' ELSE 'posts' END))) WITH CHECK ((select public.is_admin((select auth.uid()))) OR (created_by=(select auth.uid()) AND public.has_user_feature((select auth.uid()),CASE WHEN body LIKE 'LPR\_SURVEY\_V%:%' ESCAPE '\' THEN 'surveys' ELSE 'posts' END)));
ALTER POLICY "Eigene Zettel oder Admin löschen" ON public.posts USING ((select public.is_admin((select auth.uid()))) OR (created_by=(select auth.uid()) AND public.has_user_feature((select auth.uid()),CASE WHEN body LIKE 'LPR\_SURVEY\_V%:%' ESCAPE '\' THEN 'surveys' ELSE 'posts' END)));

ALTER POLICY "Redaktion schreibt Termine" ON public.events WITH CHECK ((select public.has_user_feature((select auth.uid()),'events')));
ALTER POLICY "Redaktion ändert Termine" ON public.events USING ((select public.has_user_feature((select auth.uid()),'events'))) WITH CHECK ((select public.has_user_feature((select auth.uid()),'events')));
ALTER POLICY "Redaktion löscht Termine" ON public.events USING ((select public.has_user_feature((select auth.uid()),'events')));
ALTER POLICY "Redaktion pflegt Mitglieder" ON public.council_members WITH CHECK ((select public.has_user_feature((select auth.uid()),'council')));
ALTER POLICY "Redaktion ändert Mitglieder" ON public.council_members USING ((select public.has_user_feature((select auth.uid()),'council'))) WITH CHECK ((select public.has_user_feature((select auth.uid()),'council')));
ALTER POLICY "Redaktion entfernt Mitglieder" ON public.council_members USING ((select public.has_user_feature((select auth.uid()),'council')));
ALTER POLICY "Redaktion schreibt Protokolle" ON public.protocols WITH CHECK ((select public.has_user_feature((select auth.uid()),'protocols')));
ALTER POLICY "Redaktion ändert Protokolle" ON public.protocols USING ((select public.has_user_feature((select auth.uid()),'protocols'))) WITH CHECK ((select public.has_user_feature((select auth.uid()),'protocols')));
ALTER POLICY "Redaktion löscht Protokolle" ON public.protocols USING ((select public.has_user_feature((select auth.uid()),'protocols')));

ALTER POLICY "Inbox participants read messages" ON public.inbox_messages USING ((select public.has_user_feature((select auth.uid()),'inbox')) AND (sender_id=(select auth.uid()) OR recipient_id=(select auth.uid())));
ALTER POLICY "LPR users send internal inbox messages" ON public.inbox_messages WITH CHECK (sender_id=(select auth.uid()) AND (select public.has_user_feature((select auth.uid()),'inbox')) AND public.is_lpr(recipient_id) AND NOT public.is_banned(recipient_id) AND public.has_user_feature(recipient_id,'inbox'));
ALTER POLICY "Recipient marks own inbox messages read" ON public.inbox_messages USING (recipient_id=(select auth.uid()) AND (select public.has_user_feature((select auth.uid()),'inbox'))) WITH CHECK (recipient_id=(select auth.uid()) AND (select public.has_user_feature((select auth.uid()),'inbox')));
ALTER POLICY "LPR staff read shared chat" ON public.staff_chat_messages USING ((select public.has_user_feature((select auth.uid()),'staff')));
ALTER POLICY "LPR staff send shared chat" ON public.staff_chat_messages WITH CHECK (sender_id=(select auth.uid()) AND (select public.has_user_feature((select auth.uid()),'staff')));
