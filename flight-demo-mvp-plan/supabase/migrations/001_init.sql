-- 001_init.sql
-- Minimal database schema for the flight search demo MVP.
-- No booking, no payments, no caching, no jobs, no user accounts.

create extension if not exists postgis;
create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

create table airports (
  id uuid primary key default gen_random_uuid(),
  ident text,
  iata_code text unique,
  icao_code text,
  name text not null,
  type text,
  city text,
  region_code text,
  country_code text,
  latitude double precision not null,
  longitude double precision not null,
  timezone text,
  scheduled_service boolean default false,
  keywords text,
  location geography(point, 4326),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index airports_iata_idx on airports (iata_code);
create index airports_country_idx on airports (country_code);
create index airports_location_idx on airports using gist (location);
create index airports_keywords_trgm_idx on airports using gin (keywords gin_trgm_ops);

create table carriers (
  id uuid primary key default gen_random_uuid(),
  iata_code text,
  icao_code text,
  provider_carrier_id text,
  name text not null,
  logo_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(provider_carrier_id)
);

create table search_sessions (
  id uuid primary key default gen_random_uuid(),
  trip_type text not null check (trip_type in ('one_way', 'return')),
  origin_query text,
  destination_query text,
  departure_date date not null,
  return_date date,
  adults int not null default 1,
  cabin_class text not null default 'economy',
  currency text not null default 'EUR',
  locale text not null default 'en-GB',
  market text not null default 'NL',
  include_nearby_origins boolean default false,
  nearby_radius_km int default 0,
  direct_only boolean default false,
  provider text not null,
  status text not null default 'created' check (status in ('created', 'searching', 'completed', 'failed')),
  error_message text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

create table search_origin_airports (
  search_session_id uuid references search_sessions(id) on delete cascade,
  airport_id uuid references airports(id),
  is_primary boolean default false,
  distance_km numeric,
  primary key (search_session_id, airport_id)
);

create table search_destination_airports (
  search_session_id uuid references search_sessions(id) on delete cascade,
  airport_id uuid references airports(id),
  is_primary boolean default false,
  primary key (search_session_id, airport_id)
);

create table flight_offers (
  id uuid primary key default gen_random_uuid(),
  search_session_id uuid references search_sessions(id) on delete cascade,
  provider text not null,
  provider_offer_id text,
  provider_deeplink_url text,
  total_price numeric,
  currency text not null default 'EUR',
  total_duration_minutes int,
  stops int,
  carrier_names text[],
  reliability_score int,
  reliability_label text,
  is_self_transfer boolean default false,
  is_separate_ticket_warning boolean default false,
  raw_payload jsonb,
  created_at timestamptz default now()
);

create index flight_offers_search_idx on flight_offers (search_session_id);
create index flight_offers_price_idx on flight_offers (total_price);
create index flight_offers_reliability_idx on flight_offers (reliability_score);

create table flight_segments (
  id uuid primary key default gen_random_uuid(),
  flight_offer_id uuid references flight_offers(id) on delete cascade,
  segment_order int not null,
  origin_iata text not null,
  destination_iata text not null,
  marketing_carrier_name text,
  marketing_carrier_code text,
  operating_carrier_name text,
  operating_carrier_code text,
  flight_number text,
  aircraft text,
  departure_time timestamptz not null,
  arrival_time timestamptz not null,
  duration_minutes int,
  created_at timestamptz default now()
);

create index flight_segments_offer_idx on flight_segments (flight_offer_id);

create table layovers (
  id uuid primary key default gen_random_uuid(),
  flight_offer_id uuid references flight_offers(id) on delete cascade,
  layover_order int not null,
  airport_iata text not null,
  duration_minutes int not null,
  risk_level text check (risk_level in ('low', 'medium', 'high')),
  created_at timestamptz default now()
);

create or replace function search_airports(search_text text)
returns table (
  id uuid,
  iata_code text,
  name text,
  city text,
  country_code text,
  latitude double precision,
  longitude double precision,
  rank_score real
)
language sql
stable
as $$
  select
    a.id,
    a.iata_code,
    a.name,
    a.city,
    a.country_code,
    a.latitude,
    a.longitude,
    greatest(
      similarity(coalesce(a.keywords, ''), search_text),
      case when lower(a.iata_code) = lower(search_text) then 1 else 0 end
    ) as rank_score
  from airports a
  where a.scheduled_service = true
    and a.iata_code is not null
    and (
      lower(a.iata_code) = lower(search_text)
      or a.keywords ilike '%' || search_text || '%'
      or similarity(coalesce(a.keywords, ''), search_text) > 0.15
    )
  order by
    case when lower(a.iata_code) = lower(search_text) then 0 else 1 end,
    rank_score desc,
    a.name asc
  limit 12;
$$;

create or replace function nearby_airports(origin_iata text, radius_km int)
returns table (
  id uuid,
  iata_code text,
  name text,
  city text,
  country_code text,
  distance_km numeric
)
language sql
stable
as $$
  select
    a.id,
    a.iata_code,
    a.name,
    a.city,
    a.country_code,
    round((st_distance(a.location, origin.location) / 1000)::numeric, 1) as distance_km
  from airports a
  cross join (
    select location
    from airports
    where iata_code = upper(origin_iata)
    limit 1
  ) origin
  where a.scheduled_service = true
    and a.iata_code is not null
    and st_dwithin(a.location, origin.location, radius_km * 1000)
  order by st_distance(a.location, origin.location) asc
  limit 20;
$$;
