create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  batch text not null check (batch in ('Batch 1','Batch 2','Batch 3','Batch 4')),
  status text not null check (status in ('Active','Graduated')),
  photo_url text not null,
  created_at timestamptz default now()
);

alter table public.members enable row level security;
create policy "public read members" on public.members for select using (true);
create policy "admin insert members" on public.members for insert to authenticated with check (true);
create policy "admin update members" on public.members for update to authenticated using (true);
create policy "admin delete members" on public.members for delete to authenticated using (true);

insert into storage.buckets (id, name, public) values ('member-photos','member-photos', true)
on conflict (id) do nothing;

create policy "public read photos" on storage.objects for select using (bucket_id = 'member-photos');
create policy "admin upload photos" on storage.objects for insert to authenticated with check (bucket_id = 'member-photos');
create policy "admin update photos" on storage.objects for update to authenticated using (bucket_id = 'member-photos');
create policy "admin delete photos" on storage.objects for delete to authenticated using (bucket_id = 'member-photos');
