-- Jalankan ini HANYA jika tabel members sudah dibuat sebelum Batch 4 ada.
alter table public.members drop constraint if exists members_batch_check;
alter table public.members add constraint members_batch_check
  check (batch in ('Batch 1','Batch 2','Batch 3','Batch 4'));
