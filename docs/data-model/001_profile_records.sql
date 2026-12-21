-- Draft relational model for local design review.
-- This migration has no account integration or access policies. Do not deploy
-- it to a shared or publicly accessible database as a complete application.
begin;

create table profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table profile_versions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  revision integer not null check (revision > 0),
  name text not null check (char_length(name) between 1 and 160),
  headline text not null default '' check (char_length(headline) <= 200),
  location text not null default '' check (char_length(location) <= 200),
  bio text not null default '' check (char_length(bio) <= 4000),
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (profile_id, revision),
  unique (profile_id, id)
);

create table education (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null unique references profile_versions(id) on delete cascade,
  institution text not null default '' check (char_length(institution) <= 200),
  department text not null default '' check (char_length(department) <= 160),
  degree text not null default '' check (char_length(degree) <= 160),
  start_year integer check (start_year between 1900 and 2199),
  end_year integer check (end_year between 1900 and 2199),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (start_year is null or end_year is null or end_year >= start_year)
);

create table skills (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references profile_versions(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null check (char_length(name) between 1 and 160),
  category text not null default '' check (char_length(category) <= 120),
  level text not null default '' check (char_length(level) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id, position)
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references profile_versions(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null check (char_length(name) between 1 and 160),
  category text not null default '' check (char_length(category) <= 120),
  status text not null default '' check (char_length(status) <= 120),
  description text not null default '' check (char_length(description) <= 4000),
  problem text not null default '' check (char_length(problem) <= 4000),
  objectives text not null default '' check (char_length(objectives) <= 4000),
  technologies text not null default '' check (char_length(technologies) <= 1000),
  functionality text not null default '' check (char_length(functionality) <= 4000),
  repository text not null default '' check (char_length(repository) <= 2048),
  lessons text not null default '' check (char_length(lessons) <= 4000),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id, position)
);

create table certifications (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references profile_versions(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null check (char_length(name) between 1 and 160),
  description text not null default '' check (char_length(description) <= 4000),
  issuer text not null default '' check (char_length(issuer) <= 200),
  date text not null default '' check (char_length(date) <= 40),
  url text not null default '' check (char_length(url) <= 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id, position)
);

create table achievements (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references profile_versions(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null check (char_length(name) between 1 and 160),
  description text not null default '' check (char_length(description) <= 4000),
  date text not null default '' check (char_length(date) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id, position)
);

create table experiments (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references profile_versions(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null check (char_length(name) between 1 and 160),
  description text not null default '' check (char_length(description) <= 4000),
  status text not null default '' check (char_length(status) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id, position)
);

create table professional_links (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references profile_versions(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null check (char_length(name) between 1 and 160),
  url text not null check (char_length(url) between 1 and 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id, position)
);

create table publications (
  profile_id uuid primary key references profiles(id) on delete cascade,
  version_id uuid not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (profile_id, version_id)
    references profile_versions(profile_id, id) on delete cascade
);
create index publications_version_idx on publications(version_id);

create function studenthub_touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles', 'profile_versions', 'education', 'skills', 'projects',
    'certifications', 'achievements', 'experiments', 'professional_links', 'publications'
  ] loop
    execute format('create trigger touch_updated_at before update on %I for each row execute function studenthub_touch_updated_at()', table_name);
  end loop;
end;
$$;
commit;
