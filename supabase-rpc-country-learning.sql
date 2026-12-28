-- Admin-only country learning stats RPC (applied in Supabase SQL Editor)
CREATE OR REPLACE FUNCTION public.admin_country_learning_stats()
RETURNS TABLE (
  country_name text,
  total_members bigint,
  participating_members bigint,
  completed_lessons bigint,
  average_score numeric,
  participation_rate numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH profile_country AS (
    SELECT p.id, COALESCE(NULLIF(BTRIM(p.country), ''), 'No country') AS country_name
    FROM public.profiles p
  ),
  member_stats AS (
    SELECT pc.country_name, COUNT(*) AS total_members
    FROM profile_country pc GROUP BY pc.country_name
  ),
  progress_stats AS (
    SELECT pc.country_name,
      COUNT(DISTINCT lp.user_id) AS participating_members,
      COUNT(*) FILTER (WHERE lp.status = 'completed') AS completed_lessons,
      ROUND(AVG(lp.score)::numeric, 1) AS average_score
    FROM profile_country pc
    JOIN public.learning_progress lp ON lp.user_id = pc.id
    GROUP BY pc.country_name
  )
  SELECT ms.country_name, ms.total_members,
    COALESCE(ps.participating_members, 0),
    COALESCE(ps.completed_lessons, 0),
    ps.average_score,
    ROUND(100.0 * COALESCE(ps.participating_members, 0) / NULLIF(ms.total_members, 0), 1)
  FROM member_stats ms
  LEFT JOIN progress_stats ps ON ps.country_name = ms.country_name
  ORDER BY ms.total_members DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_country_learning_stats() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_country_learning_stats() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_country_learning_stats() TO authenticated;
