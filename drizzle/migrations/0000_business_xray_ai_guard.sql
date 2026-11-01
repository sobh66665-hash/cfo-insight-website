CREATE TABLE public.business_xray_ai_guard (
 id text PRIMARY KEY CHECK (id = 'helper'),
 paused boolean NOT NULL DEFAULT false,
 status integer NOT NULL DEFAULT 503,
 message text NOT NULL DEFAULT 'The AI helper is temporarily unavailable. Please use Contact.',
 next_allowed_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.business_xray_ai_guard TO service_role;
REVOKE ALL ON public.business_xray_ai_guard FROM anon, authenticated;
ALTER TABLE public.business_xray_ai_guard ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.business_xray_ai_guard IS 'Server-only AI availability and request throttle; never stores questions, answers or visitor identifiers.';
CREATE FUNCTION public.reserve_business_xray_ai() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE gate public.business_xray_ai_guard;
BEGIN
 INSERT INTO public.business_xray_ai_guard(id) VALUES ('helper') ON CONFLICT DO NOTHING;
 SELECT * INTO gate FROM public.business_xray_ai_guard WHERE id = 'helper' FOR UPDATE;
 IF gate.paused THEN RETURN jsonb_build_object('allowed', false, 'status', gate.status, 'message', gate.message); END IF;
 IF gate.next_allowed_at > now() THEN RETURN jsonb_build_object('allowed', false, 'status', 429, 'message', 'Please wait a moment before asking another question.'); END IF;
 UPDATE public.business_xray_ai_guard SET next_allowed_at = now() + interval '2 seconds' WHERE id = 'helper';
 RETURN jsonb_build_object('allowed', true);
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_business_xray_ai() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_business_xray_ai() TO service_role;