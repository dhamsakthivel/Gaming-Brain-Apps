-- Vesper Lane. A user can read and write only their own rows.

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  timezone text,
  mode_default text not null default 'sharp'
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null,
  mode text not null,
  seed bigint not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  start_level int not null,
  end_level int not null,
  success_rate double precision not null,
  is_daily boolean not null default false
);

create table if not exists trials (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  level int not null,
  correct boolean not null,
  metric_value double precision,
  response_ms int,
  created_at timestamptz not null default now()
);

create table if not exists game_state (
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null,
  current_level int not null,
  best_metric double precision,
  day1_metric double precision,
  last_played date,
  primary key (user_id, game_id)
);

create table if not exists streaks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current int not null default 0,
  longest int not null default 0,
  freezes_left int not null default 1,
  last_run_date date
);

create table if not exists vault_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_key text not null,
  box int not null,
  next_due date not null,
  last_result text
);

create table if not exists subscriptions (
  user_id text primary key,
  status text not null,
  plan text,
  provider text,
  current_period_end timestamptz
);

alter table profiles enable row level security;
alter table sessions enable row level security;
alter table trials enable row level security;
alter table game_state enable row level security;
alter table streaks enable row level security;
alter table vault_items enable row level security;
alter table subscriptions enable row level security;

create policy profiles_own on profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy sessions_own on sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy trials_own on trials for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy game_state_own on game_state for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy streaks_own on streaks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy vault_own on vault_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy subscriptions_read on subscriptions for select using (auth.uid()::text = user_id);
