-- Moonlight Booth LDR Photobooth Schema for Supabase
-- Run this SQL inside Supabase SQL Editor (Project -> SQL Editor -> New Query)

create extension if not exists "pgcrypto";

-- 1. LDR Rooms Table
create table if not exists public.ldr_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique,
  host_name text not null default 'Host',
  guest_name text,
  host_ready boolean not null default true,
  guest_ready boolean not null default false,
  status text not null default 'waiting'
    check (status in ('waiting', 'countdown', 'capturing', 'processing', 'completed', 'expired')),
  shot_count integer not null default 4 check (shot_count in (3, 4)),
  current_shot_index integer not null default 0,
  countdown_start_at timestamptz,
  template_id text not null default 'y2k-chrome',
  filter_id text not null default 'coffee-tone',
  paper_tone text not null default 'cream',
  expires_at timestamptz not null default (now() + interval '4 hours'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ldr_rooms_code on public.ldr_rooms (room_code);
create index if not exists idx_ldr_rooms_expires on public.ldr_rooms (expires_at);

-- 2. LDR Photos Table (room-scoped photo exchange)
create table if not exists public.ldr_photos (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.ldr_rooms(id) on delete cascade,
  role text not null check (role in ('host', 'guest')),
  slot_index integer not null check (slot_index >= 0 and slot_index < 4),
  storage_path text not null,
  public_url text not null,
  created_at timestamptz not null default now(),
  unique (room_id, role, slot_index)
);

create index if not exists idx_ldr_photos_room on public.ldr_photos (room_id);

-- 3. Enable Realtime on both tables
alter publication supabase_realtime add table public.ldr_rooms;
alter publication supabase_realtime add table public.ldr_photos;

-- 4. Enable Row Level Security (RLS)
alter table public.ldr_rooms enable row level security;
alter table public.ldr_photos enable row level security;

-- Policies for ldr_rooms: only non-expired rooms can be read/updated, anyone with room code can join
drop policy if exists "Read active ldr rooms" on public.ldr_rooms;
create policy "Read active ldr rooms"
  on public.ldr_rooms
  for select
  using (expires_at > now() or status = 'completed');

drop policy if exists "Create ldr rooms" on public.ldr_rooms;
create policy "Create ldr rooms"
  on public.ldr_rooms
  for insert
  with check (true);

drop policy if exists "Update active ldr rooms" on public.ldr_rooms;
create policy "Update active ldr rooms"
  on public.ldr_rooms
  for update
  using (expires_at > now())
  with check (true);

-- Policies for ldr_photos: scoped to existing non-expired rooms
drop policy if exists "Read room photos" on public.ldr_photos;
create policy "Read room photos"
  on public.ldr_photos
  for select
  using (
    exists (
      select 1 from public.ldr_rooms r
      where r.id = room_id and (r.expires_at > now() or r.status = 'completed')
    )
  );

drop policy if exists "Insert room photos" on public.ldr_photos;
create policy "Insert room photos"
  on public.ldr_photos
  for insert
  with check (
    exists (
      select 1 from public.ldr_rooms r
      where r.id = room_id and r.expires_at > now()
    )
  );

drop policy if exists "Update room photos" on public.ldr_photos;
create policy "Update room photos"
  on public.ldr_photos
  for update
  using (
    exists (
      select 1 from public.ldr_rooms r
      where r.id = room_id and r.expires_at > now()
    )
  );

drop policy if exists "Delete room photos" on public.ldr_photos;
create policy "Delete room photos"
  on public.ldr_photos
  for delete
  using (
    exists (
      select 1 from public.ldr_rooms r
      where r.id = room_id
    )
  );

-- 5. Storage Bucket for LDR Photos
insert into storage.buckets (id, name, public)
values ('ldr-photos', 'ldr-photos', true)
on conflict (id) do nothing;

-- Storage RLS Policies (scoped to ldr-photos bucket & valid room folder UUID)
drop policy if exists "Public read ldr-photos" on storage.objects;
create policy "Public read ldr-photos"
  on storage.objects
  for select
  using (bucket_id = 'ldr-photos');

drop policy if exists "Upload ldr-photos to active room" on storage.objects;
create policy "Upload ldr-photos to active room"
  on storage.objects
  for insert
  with check (
    bucket_id = 'ldr-photos'
    and exists (
      select 1 from public.ldr_rooms r
      where r.id::text = (storage.foldername(name))[1]
      and r.expires_at > now()
    )
  );

drop policy if exists "Delete ldr-photos in room" on storage.objects;
create policy "Delete ldr-photos in room"
  on storage.objects
  for delete
  using (bucket_id = 'ldr-photos');
