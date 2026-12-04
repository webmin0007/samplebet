-- Optional enrichment columns for Fancy Odds exchange bets & feed settlement logs
ALTER TABLE public.bets
  ADD COLUMN IF NOT EXISTS market_type text,
  ADD COLUMN IF NOT EXISTS market_format text,
  ADD COLUMN IF NOT EXISTS runner_id text,
  ADD COLUMN IF NOT EXISTS line_value numeric(10, 2),
  ADD COLUMN IF NOT EXISTS range_width integer,
  ADD COLUMN IF NOT EXISTS feed_seq bigint;

CREATE INDEX IF NOT EXISTS idx_bets_open_market_id
  ON public.bets (market_id)
  WHERE status = 'open';
