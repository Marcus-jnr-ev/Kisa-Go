CREATE OR REPLACE FUNCTION public.get_global_leaderboard()
RETURNS TABLE (
  player_rank BIGINT,
  nickname TEXT,
  total_points BIGINT,
  wins BIGINT,
  completed_tournaments BIGINT,
  is_current_user BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to view the leaderboard.';
  END IF;

  RETURN QUERY
  WITH completed_history AS (
    SELECT
      p.user_id,
      p.nickname,
      p.score,
      p.joined_at,
      p.tournament_id,
      MAX(p.score) OVER (PARTITION BY p.tournament_id) AS winning_score
    FROM public.players p
    JOIN public.tournaments t ON t.id = p.tournament_id
    WHERE t.status = 'completed'
  ),
  player_totals AS (
    SELECT
      h.user_id,
      (ARRAY_AGG(h.nickname ORDER BY h.joined_at DESC, h.tournament_id DESC))[1] AS nickname,
      SUM(h.score)::BIGINT AS total_points,
      COUNT(*) FILTER (WHERE h.score = h.winning_score)::BIGINT AS wins,
      COUNT(*)::BIGINT AS completed_tournaments
    FROM completed_history h
    GROUP BY h.user_id
  )
  SELECT
    RANK() OVER (ORDER BY totals.total_points DESC)::BIGINT AS player_rank,
    totals.nickname,
    totals.total_points,
    totals.wins,
    totals.completed_tournaments,
    totals.user_id = v_user_id AS is_current_user
  FROM player_totals totals
  ORDER BY
    totals.total_points DESC,
    totals.wins DESC,
    totals.completed_tournaments DESC,
    totals.nickname ASC
  LIMIT 100;
END;
$$;

REVOKE ALL ON FUNCTION public.get_global_leaderboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_global_leaderboard() TO authenticated;
