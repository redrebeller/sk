-- Migration to Fix Editors Display, Add Software List, and Enhance Features

-- 1. Add 'software' column to editors table
ALTER TABLE public.editors ADD COLUMN IF NOT EXISTS software TEXT[] DEFAULT '{}';

-- 2. Update handle_new_user trigger to automatically create editor profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role public.app_role;
  role_text text;
  new_profile_id uuid;
BEGIN
  -- Safe role assignment logic
  role_text := NEW.raw_user_meta_data->>'role';
  
  IF role_text = 'admin' THEN
    user_role := 'admin';
  ELSIF role_text = 'editor' THEN
    user_role := 'editor';
  ELSE
    user_role := 'client';
  END IF;

  -- Insert Profile
  INSERT INTO public.profiles (id, name, role, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'New User'),
    user_role,
    NULL -- Explicitly set NULL for username to avoid unique constraint issues until set
  )
  RETURNING id INTO new_profile_id;

  -- If role is editor, create entry in editors table
  IF user_role = 'editor' THEN
    INSERT INTO public.editors (profile_id, starting_price, skills, software)
    VALUES (new_profile_id, 50, 'Video Editing', '{}');
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Backfill missing editor records for existing users with 'editor' role
INSERT INTO public.editors (profile_id, starting_price, skills, software)
SELECT id, 50, 'Video Editing', '{}'
FROM public.profiles
WHERE role = 'editor'
  AND NOT EXISTS (SELECT 1 FROM public.editors WHERE profile_id = public.profiles.id);

-- 4. Update Policies to ensure Software is viewable
-- (Existing policy "Editors are viewable by everyone" should cover the new column, but good to double check)
-- No changes needed if SELECT USING (true) is used.

-- 5. Add some default software to existing editors for demo purposes
UPDATE public.editors
SET software = ARRAY['Adobe Premiere Pro', 'After Effects', 'DaVinci Resolve']
WHERE software IS NULL OR software = '{}';

-- 6. Ensure Verified column in profiles is accessible (it is public)
-- (No changes needed)

