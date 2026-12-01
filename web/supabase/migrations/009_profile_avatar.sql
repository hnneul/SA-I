-- 15-A 프로필 사진: 비공개 버킷 avatars, 파일은 {내 id}/avatar.jpg 하나
-- avatar_updated_at 이 null 이면 사진 없음(캐릭터 이미지), 값이 있으면 사진 주소의 버전으로 씀
alter table public.profiles add column if not exists avatar_updated_at timestamptz;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

-- 본인 폴더({내 id}/...)만 읽고 쓰고 지울 수 있음
create policy "avatars 본인 폴더 읽기" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars 본인 폴더 올리기" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars 본인 폴더 바꾸기" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars 본인 폴더 지우기" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
