-- Additive migration; existing orders remain intact.
CREATE TABLE IF NOT EXISTS public.falcon_narrative_signals (topic text NOT NULL, video_id text NOT NULL, observed_at timestamptz NOT NULL, payload jsonb NOT NULL, score integer, PRIMARY KEY(topic,video_id,observed_at));
CREATE INDEX IF NOT EXISTS falcon_narrative_signals_topic_time ON public.falcon_narrative_signals(topic,observed_at DESC);
CREATE TABLE IF NOT EXISTS public.falcon_narrative_briefs (id uuid PRIMARY KEY, owner_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'pending', brief jsonb, provenance jsonb, quota_day date, owner_slot integer, global_slot integer);
ALTER TABLE public.falcon_narrative_briefs ADD COLUMN IF NOT EXISTS quota_day date, ADD COLUMN IF NOT EXISTS owner_slot integer, ADD COLUMN IF NOT EXISTS global_slot integer;
CREATE INDEX IF NOT EXISTS falcon_narrative_briefs_owner ON public.falcon_narrative_briefs(owner_id,created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS falcon_narrative_briefs_owner_quota ON public.falcon_narrative_briefs(owner_id,quota_day,owner_slot);
CREATE UNIQUE INDEX IF NOT EXISTS falcon_narrative_briefs_global_quota ON public.falcon_narrative_briefs(quota_day,global_slot);
CREATE TABLE IF NOT EXISTS public.falcon_narrative_runs (topic text NOT NULL, bucket bigint NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'running', detail text, PRIMARY KEY(topic,bucket));
ALTER TABLE public.falcon_orders ADD COLUMN IF NOT EXISTS narrative_provenance jsonb, ADD COLUMN IF NOT EXISTS narrative_gallery boolean NOT NULL DEFAULT false;
