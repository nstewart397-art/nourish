-- Nourish schema. Feed MVP uses: profiles, meals, meal_items, meal_likes, meal_comments.
-- meal_plans, meal_plan_entries, shopping_lists, shopping_list_items and
-- product_links are created now so later features don't need a reshape.

create extension if not exists "pgcrypto";

-- ---------- Profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  role text not null default 'athlete' check (role in ('athlete','coach')),
  bio text,
  created_at timestamptz not null default now()
);

create table public.follows (
  follower_id uuid references public.profiles(id) on delete cascade,
  followee_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id)
);

-- ---------- Meals ----------
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  caption text,
  photo_url text,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  servings numeric not null default 1,
  -- Totals as eaten. Macros are columns so they can be filtered/sorted;
  -- micros live in jsonb keyed by MicronutrientKey (see src/types.ts).
  calories numeric not null,
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null,
  fiber_g numeric,
  sugar_g numeric,
  micros jsonb not null default '{}'::jsonb,
  tags text[] not null default '{}',
  visibility text not null default 'public' check (visibility in ('public','followers','private')),
  source_meal_id uuid references public.meals(id) on delete set null, -- "copy this meal"
  like_count int not null default 0,
  comment_count int not null default 0,
  created_at timestamptz not null default now()
);
create index meals_feed_idx on public.meals (created_at desc);
create index meals_author_idx on public.meals (author_id, created_at desc);

create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals(id) on delete cascade,
  position int not null default 0,
  name text not null,
  quantity numeric not null,
  unit text not null,
  nutrients jsonb, -- optional per-ingredient Nutrients
  food_id text      -- future: id in a food database (USDA, Open Food Facts...)
);
create index meal_items_meal_idx on public.meal_items (meal_id, position);

-- Where to buy an ingredient. Future "shop this meal" feature.
create table public.product_links (
  id uuid primary key default gen_random_uuid(),
  meal_item_id uuid references public.meal_items(id) on delete cascade,
  retailer text not null,
  product_id text,
  url text not null,
  price numeric,
  currency text default 'USD'
);

create table public.meal_likes (
  meal_id uuid references public.meals(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (meal_id, user_id)
);

create table public.meal_comments (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- Keep like_count / comment_count in sync.
create or replace function public.bump_counts() returns trigger language plpgsql security definer as $$
begin
  if tg_table_name = 'meal_likes' then
    update public.meals set like_count = like_count + (case when tg_op = 'INSERT' then 1 else -1 end)
      where id = coalesce(new.meal_id, old.meal_id);
  else
    update public.meals set comment_count = comment_count + (case when tg_op = 'INSERT' then 1 else -1 end)
      where id = coalesce(new.meal_id, old.meal_id);
  end if;
  return null;
end $$;
create trigger meal_likes_count after insert or delete on public.meal_likes for each row execute function public.bump_counts();
create trigger meal_comments_count after insert or delete on public.meal_comments for each row execute function public.bump_counts();

-- ---------- Future: meal plans & shopping lists ----------
create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  source text not null check (source in ('coach','ai','user')),
  days int not null default 7,
  targets jsonb, -- daily Nutrients targets
  visibility text not null default 'private' check (visibility in ('public','followers','private')),
  created_at timestamptz not null default now()
);

create table public.meal_plan_entries (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.meal_plans(id) on delete cascade,
  day int not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  meal_id uuid not null references public.meals(id) on delete cascade
);

create table public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  meal_plan_id uuid references public.meal_plans(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.shopping_lists(id) on delete cascade,
  name text not null,
  quantity numeric not null,
  unit text not null,
  product_link_id uuid references public.product_links(id) on delete set null,
  checked boolean not null default false
);

-- ---------- Row level security ----------
alter table public.profiles enable row level security;
alter table public.follows enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.product_links enable row level security;
alter table public.meal_likes enable row level security;
alter table public.meal_comments enable row level security;
alter table public.meal_plans enable row level security;
alter table public.meal_plan_entries enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;

create policy "profiles readable" on public.profiles for select using (true);
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "follows readable" on public.follows for select using (true);
create policy "own follows" on public.follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

create policy "meals visible" on public.meals for select using (
  visibility = 'public'
  or author_id = auth.uid()
  or (visibility = 'followers' and exists (
    select 1 from public.follows f where f.follower_id = auth.uid() and f.followee_id = author_id))
);
create policy "own meals" on public.meals for all using (auth.uid() = author_id) with check (auth.uid() = author_id);

create policy "items visible with meal" on public.meal_items for select using (
  exists (select 1 from public.meals m where m.id = meal_id));
create policy "own items" on public.meal_items for all using (
  exists (select 1 from public.meals m where m.id = meal_id and m.author_id = auth.uid()))
  with check (exists (select 1 from public.meals m where m.id = meal_id and m.author_id = auth.uid()));

create policy "links readable" on public.product_links for select using (true);

create policy "likes readable" on public.meal_likes for select using (true);
create policy "own likes" on public.meal_likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "comments readable" on public.meal_comments for select using (
  exists (select 1 from public.meals m where m.id = meal_id));
create policy "own comments" on public.meal_comments for all using (auth.uid() = author_id) with check (auth.uid() = author_id);

create policy "plans visible" on public.meal_plans for select using (visibility = 'public' or owner_id = auth.uid());
create policy "own plans" on public.meal_plans for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "plan entries visible" on public.meal_plan_entries for select using (
  exists (select 1 from public.meal_plans p where p.id = plan_id));
create policy "own plan entries" on public.meal_plan_entries for all using (
  exists (select 1 from public.meal_plans p where p.id = plan_id and p.owner_id = auth.uid()));

create policy "own lists" on public.shopping_lists for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "own list items" on public.shopping_list_items for all using (
  exists (select 1 from public.shopping_lists l where l.id = list_id and l.owner_id = auth.uid()));

-- ---------- Storage: meal photos ----------
insert into storage.buckets (id, name, public) values ('meal-photos', 'meal-photos', true)
  on conflict (id) do nothing;
create policy "meal photos readable" on storage.objects for select using (bucket_id = 'meal-photos');
create policy "upload own meal photos" on storage.objects for insert
  with check (bucket_id = 'meal-photos' and auth.uid()::text = (storage.foldername(name))[1]);

-- Create a profile row when a user signs up (including anonymous sign-in).
create or replace function public.handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id, 'user_' || substr(new.id::text, 1, 8), coalesce(new.raw_user_meta_data->>'display_name', 'New athlete'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
