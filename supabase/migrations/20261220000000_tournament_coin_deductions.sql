CREATE OR REPLACE FUNCTION public.deduct_coins(
  p_amount INTEGER,
  p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_balance INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to spend coins.';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'A positive coin amount is required.';
  END IF;

  PERFORM public.ensure_user_wallet();

  UPDATE public.user_wallets
  SET
    coin_balance = coin_balance - p_amount,
    updated_at = now()
  WHERE user_id = v_user_id
    AND coin_balance >= p_amount
  RETURNING coin_balance INTO v_new_balance;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient coins to complete this action.';
  END IF;

  INSERT INTO public.coin_transactions (user_id, kind, reason, amount, balance_after, metadata)
  VALUES (
    v_user_id,
    'spent',
    p_reason,
    -p_amount,
    v_new_balance,
    jsonb_build_object('reason', p_reason)
  );

  RETURN jsonb_build_object('balance', v_new_balance);
END;
$$;

REVOKE ALL ON FUNCTION public.deduct_coins(INTEGER, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.deduct_coins(INTEGER, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_tournament_shell(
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

  PERFORM public.deduct_coins(3, 'create-tournament');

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

  PERFORM public.deduct_coins(1, 'join-tournament');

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

REVOKE ALL ON FUNCTION public.join_tournament(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_tournament(TEXT, TEXT) TO authenticated;
