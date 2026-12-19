ALTER TABLE public.tournaments
  ADD COLUMN IF NOT EXISTS question_duration_seconds INTEGER NOT NULL DEFAULT 15
    CHECK (question_duration_seconds IN (10, 15, 20, 30)),
  ADD COLUMN IF NOT EXISTS max_players INTEGER NOT NULL DEFAULT 10
    CHECK (max_players IN (2, 5, 10)),
  ADD COLUMN IF NOT EXISTS question_count INTEGER NOT NULL DEFAULT 10
    CHECK (question_count IN (5, 10, 15, 20));

DROP FUNCTION IF EXISTS public.create_tournament_shell(TEXT, TEXT);

CREATE FUNCTION public.create_tournament_shell(
  p_name TEXT,
  p_host_nickname TEXT,
  p_question_duration_seconds INTEGER,
  p_max_players INTEGER,
  p_question_count INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_code TEXT;
  v_tournament_id UUID;
  v_player_id UUID;
  v_attempts INTEGER := 0;
  v_trimmed_name TEXT := trim(p_name);
  v_trimmed_nickname TEXT := trim(p_host_nickname);
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to create a tournament.';
  END IF;

  IF char_length(v_trimmed_name) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'Tournament name must be between 1 and 100 characters.';
  END IF;

  IF char_length(v_trimmed_nickname) NOT BETWEEN 1 AND 25 THEN
    RAISE EXCEPTION 'Host nickname must be between 1 and 25 characters.';
  END IF;

  IF p_question_duration_seconds IS NULL
    OR p_max_players IS NULL
    OR p_question_count IS NULL
    OR p_question_duration_seconds NOT IN (10, 15, 20, 30)
    OR p_max_players NOT IN (2, 5, 10)
    OR p_question_count NOT IN (5, 10, 15, 20)
  THEN
    RAISE EXCEPTION 'Invalid tournament settings.';
  END IF;

  LOOP
    v_code := public.generate_tournament_code();
    BEGIN
      INSERT INTO public.tournaments (
        code,
        name,
        host_id,
        status,
        question_duration_seconds,
        max_players,
        question_count
      )
      VALUES (
        v_code,
        v_trimmed_name,
        v_user_id,
        'lobby',
        p_question_duration_seconds,
        p_max_players,
        p_question_count
      )
      RETURNING id INTO v_tournament_id;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      v_attempts := v_attempts + 1;
      IF v_attempts > 10 THEN
        RAISE EXCEPTION 'Failed to generate unique room code. Please try again.';
      END IF;
    END;
  END LOOP;

  INSERT INTO public.players (tournament_id, user_id, nickname, is_host, score)
  VALUES (v_tournament_id, v_user_id, v_trimmed_nickname, true, 0)
  RETURNING id INTO v_player_id;

  RETURN jsonb_build_object(
    'tournament_id', v_tournament_id,
    'code', v_code,
    'player_id', v_player_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_tournament_shell(TEXT, TEXT, INTEGER, INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_tournament_shell(TEXT, TEXT, INTEGER, INTEGER, INTEGER) TO authenticated;

CREATE OR REPLACE FUNCTION public.join_tournament(
  p_code TEXT,
  p_nickname TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_tournament RECORD;
  v_player_id UUID;
  v_count INTEGER;
  v_trimmed_code TEXT := upper(trim(p_code));
  v_trimmed_nickname TEXT := trim(p_nickname);
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to join a tournament.';
  END IF;

  IF char_length(v_trimmed_nickname) NOT BETWEEN 1 AND 25 THEN
    RAISE EXCEPTION 'Nickname must be between 1 and 25 characters.';
  END IF;

  SELECT * INTO v_tournament
  FROM public.tournaments
  WHERE code = v_trimmed_code
  FOR UPDATE;

  IF v_tournament IS NULL THEN
    RAISE EXCEPTION 'Tournament with code % not found.', v_trimmed_code;
  END IF;

  IF v_tournament.status NOT IN ('lobby', 'active') THEN
    RAISE EXCEPTION 'Tournament is not open for joining.';
  END IF;

  SELECT id INTO v_player_id
  FROM public.players
  WHERE tournament_id = v_tournament.id AND user_id = v_user_id;

  IF v_player_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'tournament_id', v_tournament.id,
      'code', v_tournament.code,
      'player_id', v_player_id,
      'reconnected', true
    );
  END IF;

  SELECT count(*) INTO v_count
  FROM public.players
  WHERE tournament_id = v_tournament.id;

  IF v_count >= v_tournament.max_players THEN
    RAISE EXCEPTION 'Tournament is full (maximum % total players).', v_tournament.max_players;
  END IF;

  INSERT INTO public.players (tournament_id, user_id, nickname, is_host, score)
  VALUES (v_tournament.id, v_user_id, v_trimmed_nickname, (v_user_id = v_tournament.host_id), 0)
  RETURNING id INTO v_player_id;

  RETURN jsonb_build_object(
    'tournament_id', v_tournament.id,
    'code', v_tournament.code,
    'player_id', v_player_id,
    'reconnected', false
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.start_tournament(p_tournament_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_tournament RECORD;
  v_question_count INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to start a tournament.';
  END IF;

  SELECT * INTO v_tournament
  FROM public.tournaments
  WHERE id = p_tournament_id;

  IF v_tournament IS NULL THEN
    RAISE EXCEPTION 'Tournament not found.';
  END IF;
  IF v_tournament.host_id != v_user_id THEN
    RAISE EXCEPTION 'Only the tournament host can start the tournament.';
  END IF;
  IF v_tournament.status != 'lobby' THEN
    RAISE EXCEPTION 'Tournament is not in lobby state.';
  END IF;

  SELECT count(*) INTO v_question_count
  FROM public.questions
  WHERE tournament_id = p_tournament_id;

  IF v_question_count <> v_tournament.question_count THEN
    RAISE EXCEPTION 'Tournament requires exactly % generated questions.', v_tournament.question_count;
  END IF;

  UPDATE public.tournaments
  SET
    status = 'active',
    current_question_position = 1,
    current_question_starts_at = now(),
    current_question_ends_at = now() + make_interval(secs => v_tournament.question_duration_seconds),
    updated_at = now()
  WHERE id = p_tournament_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.advance_tournament_question(p_tournament_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_tournament RECORD;
  v_total_questions INTEGER;
  v_next_position INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to advance tournament.';
  END IF;

  SELECT * INTO v_tournament
  FROM public.tournaments
  WHERE id = p_tournament_id;

  IF v_tournament IS NULL THEN
    RAISE EXCEPTION 'Tournament not found.';
  END IF;
  IF v_tournament.host_id != v_user_id THEN
    RAISE EXCEPTION 'Only the host can advance the tournament.';
  END IF;
  IF v_tournament.status != 'active' THEN
    RAISE EXCEPTION 'Tournament is not active.';
  END IF;

  SELECT count(*) INTO v_total_questions
  FROM public.questions
  WHERE tournament_id = p_tournament_id;

  v_next_position := v_tournament.current_question_position + 1;
  IF v_next_position <= v_total_questions THEN
    UPDATE public.tournaments
    SET
      current_question_position = v_next_position,
      current_question_starts_at = now(),
      current_question_ends_at = now() + make_interval(secs => v_tournament.question_duration_seconds),
      updated_at = now()
    WHERE id = p_tournament_id;

    RETURN jsonb_build_object(
      'success', true,
      'status', 'active',
      'current_question_position', v_next_position
    );
  END IF;

  UPDATE public.tournaments
  SET status = 'completed', updated_at = now()
  WHERE id = p_tournament_id;

  RETURN jsonb_build_object(
    'success', true,
    'status', 'completed',
    'current_question_position', v_tournament.current_question_position
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.replace_generated_tournament_questions(
  p_tournament_id UUID,
  p_questions JSONB
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_tournament RECORD;
  v_question JSONB;
  v_options JSONB;
  v_option JSONB;
  v_question_text TEXT;
  v_correct_index_text TEXT;
  v_correct_index INTEGER;
  v_question_id UUID;
  v_position INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to save generated questions.';
  END IF;

  SELECT * INTO v_tournament
  FROM public.tournaments
  WHERE id = p_tournament_id AND host_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Only the tournament host can save generated questions.';
  END IF;
  IF v_tournament.status <> 'lobby' THEN
    RAISE EXCEPTION 'Questions can only be generated before the tournament starts.';
  END IF;
  IF p_questions IS NULL OR jsonb_typeof(p_questions) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Generated questions must be an array.';
  END IF;
  IF jsonb_array_length(p_questions) <> v_tournament.question_count THEN
    RAISE EXCEPTION 'Exactly % generated questions are required.', v_tournament.question_count;
  END IF;

  DELETE FROM public.questions WHERE tournament_id = p_tournament_id;

  FOR v_question IN SELECT value FROM jsonb_array_elements(p_questions) AS items(value)
  LOOP
    v_question_text := trim(COALESCE(v_question ->> 'question_text', ''));
    v_options := v_question -> 'options';
    v_correct_index_text := v_question ->> 'correct_option_index';

    IF char_length(v_question_text) < 5
      OR jsonb_typeof(v_options) IS DISTINCT FROM 'array'
      OR jsonb_typeof(v_question -> 'correct_option_index') IS DISTINCT FROM 'number'
      OR v_correct_index_text !~ '^[0-3]$'
    THEN
      RAISE EXCEPTION 'A generated question has invalid fields.';
    END IF;
    IF jsonb_array_length(v_options) <> 4 THEN
      RAISE EXCEPTION 'Each generated question must have exactly four options.';
    END IF;

    FOR v_option IN SELECT value FROM jsonb_array_elements(v_options) AS options(value)
    LOOP
      IF jsonb_typeof(v_option) IS DISTINCT FROM 'string'
        OR char_length(trim(v_option #>> '{}')) = 0
      THEN
        RAISE EXCEPTION 'Generated answer options must be non-empty strings.';
      END IF;
    END LOOP;

    v_correct_index := v_correct_index_text::INTEGER;
    v_position := v_position + 1;

    INSERT INTO public.questions (tournament_id, position, question_text, options)
    VALUES (p_tournament_id, v_position, v_question_text, v_options)
    RETURNING id INTO v_question_id;

    INSERT INTO public.question_secrets (question_id, correct_option_index)
    VALUES (v_question_id, v_correct_index);
  END LOOP;

  RETURN v_position;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_tournament_join_preview(p_code TEXT)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT jsonb_build_object(
    'name', t.name,
    'material_name', tm.original_filename,
    'generation_status', tm.generation_status,
    'question_count', t.question_count,
    'question_duration_seconds', t.question_duration_seconds,
    'max_players', t.max_players,
    'players_joined', (
      SELECT count(*)::INTEGER
      FROM public.players p
      WHERE p.tournament_id = t.id
    )
  )
  FROM public.tournaments t
  LEFT JOIN public.tournament_materials tm ON tm.tournament_id = t.id
  WHERE t.code = upper(trim(p_code))
    AND t.status IN ('lobby', 'active');
$$;

REVOKE ALL ON FUNCTION public.get_tournament_join_preview(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_tournament_join_preview(TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.replace_generated_tournament_questions(UUID, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.replace_generated_tournament_questions(UUID, JSONB) TO authenticated;
