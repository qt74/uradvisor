-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can read their own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- Price snapshots
CREATE TABLE public.price_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  captured_on date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  plan_id text NOT NULL,
  operator text NOT NULL,
  plan_name text NOT NULL,
  price_monthly numeric NOT NULL,
  promo_price numeric,
  promo_months integer,
  data_gb numeric,
  dataset_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (captured_on, plan_id)
);

GRANT SELECT ON public.price_snapshots TO anon, authenticated;
GRANT ALL ON public.price_snapshots TO service_role;
ALTER TABLE public.price_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Price history is public"
ON public.price_snapshots FOR SELECT TO anon, authenticated
USING (true);

-- Anonymous demand events
CREATE TABLE public.plan_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  event_type text NOT NULL CHECK (event_type IN ('view_plan','open_link','compare','recommended','runner_up')),
  plan_id text NOT NULL CHECK (char_length(plan_id) <= 80),
  operator text CHECK (char_length(operator) <= 40),
  budget_bucket integer CHECK (budget_bucket >= 0 AND budget_bucket <= 2000),
  data_bucket integer CHECK (data_bucket >= 0 AND data_bucket <= 1000),
  search_term text CHECK (char_length(search_term) <= 120)
);

GRANT INSERT ON public.plan_events TO anon, authenticated;
GRANT SELECT ON public.plan_events TO authenticated;
GRANT ALL ON public.plan_events TO service_role;
ALTER TABLE public.plan_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record an anonymous plan event"
ON public.plan_events FOR INSERT TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Admins can read plan events"
ON public.plan_events FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX plan_events_created_idx ON public.plan_events (created_at DESC);
CREATE INDEX plan_events_plan_idx ON public.plan_events (plan_id);

-- Contact messages
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
  plan_id text CHECK (char_length(plan_id) <= 80),
  plan_name text CHECK (char_length(plan_name) <= 120),
  lang text CHECK (char_length(lang) <= 5),
  emailed boolean NOT NULL DEFAULT false
);

GRANT SELECT ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read contact messages"
ON public.contact_messages FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Job runs (single-flight lock + audit for the daily check)
CREATE TABLE public.job_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running',
  detail text
);

GRANT SELECT ON public.job_runs TO authenticated;
GRANT ALL ON public.job_runs TO service_role;
ALTER TABLE public.job_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read job runs"
ON public.job_runs FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX job_runs_job_idx ON public.job_runs (job, started_at DESC);