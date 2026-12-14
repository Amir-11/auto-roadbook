CREATE TABLE public.booking_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL DEFAULT 'reservation',
  status text NOT NULL DEFAULT 'new',
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  message text,
  car_id text,
  car_name text,
  pickup_location text NOT NULL,
  dropoff_location text,
  pickup_at text,
  return_at text,
  days integer NOT NULL DEFAULT 1,
  addons text[] NOT NULL DEFAULT '{}',
  total_tnd numeric(10,2),
  deposit_tnd numeric(10,2),
  locale text NOT NULL DEFAULT 'fr'
);
CREATE INDEX booking_requests_created_at_idx ON public.booking_requests (created_at DESC);
GRANT ALL ON public.booking_requests TO service_role;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;