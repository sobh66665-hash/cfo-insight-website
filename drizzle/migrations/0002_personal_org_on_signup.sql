CREATE OR REPLACE FUNCTION public.handle_new_user_organization()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _org uuid;
BEGIN
  INSERT INTO public.organizations(name, is_personal, created_by)
  VALUES ('Personal workspace', true, NEW.id)
  ON CONFLICT (created_by) WHERE is_personal DO NOTHING
  RETURNING id INTO _org;
  IF _org IS NULL THEN SELECT id INTO _org FROM public.organizations WHERE created_by = NEW.id AND is_personal; END IF;
  INSERT INTO public.organization_members(organization_id, user_id, role) VALUES (_org, NEW.id, 'owner') ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_organization() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_created_organization ON auth.users;
CREATE TRIGGER on_auth_user_created_organization AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_organization();

CREATE OR REPLACE FUNCTION public.ensure_personal_organization()
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _org uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  INSERT INTO public.organizations(name, is_personal, created_by) VALUES ('Personal workspace', true, _uid)
  ON CONFLICT (created_by) WHERE is_personal DO NOTHING;
  SELECT id INTO _org FROM public.organizations WHERE created_by = _uid AND is_personal;
  INSERT INTO public.organization_members(organization_id, user_id, role) VALUES (_org, _uid, 'owner') ON CONFLICT DO NOTHING;
  RETURN _org;
END $$;