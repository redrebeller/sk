
-- Add cover_url to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS cover_url TEXT;

-- Update site_settings to allow more customization if needed (optional, but good practice)
-- (No changes needed for site_settings yet based on current schema)
