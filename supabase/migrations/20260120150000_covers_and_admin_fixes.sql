-- Migration for Cover Images and Admin Fixes

-- 1. Add cover_url to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cover_url TEXT;

-- 2. Create Storage Buckets for User Content (Avatars and Covers)
-- Note: In Supabase SQL, creating buckets is usually done via API, but we can try inserting into storage.buckets if permissions allow.
-- For safety, we will assume buckets 'avatars' and 'covers' need to be created in the dashboard or via this script if possible.
-- We will set up RLS policies for storage objects assuming the buckets exist.

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true), ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Storage Policies (Allow public read, authenticated upload for own folder)

-- Avatars Policies
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Covers Policies
CREATE POLICY "Cover images are publicly accessible"
ON storage.objects FOR SELECT
USING ( bucket_id = 'covers' );

CREATE POLICY "Users can upload their own cover"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'covers' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own cover"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'covers' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- 4. Fix Admin Permissions for 'editors' table update (Featured Status)
-- The existing policy "Editors can update own data" restricts updates to the owner.
-- We need a policy that allows Admins to update ANY editor record.

CREATE POLICY "Admins can update any editor"
ON public.editors
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

-- 5. Fix Admin Permissions for 'profiles' table update (Verify Status)
CREATE POLICY "Admins can update any profile"
ON public.profiles
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

