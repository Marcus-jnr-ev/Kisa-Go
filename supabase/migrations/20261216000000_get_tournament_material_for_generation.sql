-- Read registered PDF metadata through a host-authorized RPC so generation
-- does not depend on direct tournament_materials SELECT visibility.

CREATE OR REPLACE FUNCTION public.get_tournament_material_for_generation(
  p_tournament_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_storage_path TEXT;
  v_generation_status TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to generate tournament questions.';
  END IF;

  PERFORM 1
  FROM public.tournaments
  WHERE id = p_tournament_id
    AND host_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only the tournament host can generate questions.';
  END IF;

  SELECT storage_path, generation_status
  INTO v_storage_path, v_generation_status
  FROM public.tournament_materials
  WHERE tournament_id = p_tournament_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No PDF material is registered for this tournament. Upload the PDF again.';
  END IF;

  RETURN jsonb_build_object(
    'storage_path', v_storage_path,
    'generation_status', v_generation_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_tournament_material_for_generation(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_tournament_material_for_generation(UUID) TO authenticated;
