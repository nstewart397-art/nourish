-- Let users delete their own meal photos.
create policy "delete own meal photos" on storage.objects for delete
  using (bucket_id = 'meal-photos' and auth.uid()::text = (storage.foldername(name))[1]);
