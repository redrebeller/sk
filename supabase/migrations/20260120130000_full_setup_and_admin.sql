-- Full Migration Script for Glass Canvas Pro (OLED Theme & Admin Setup)
-- This script sets up the schema, policies, and upgrades a user to admin.
-- It is designed to be idempotent and robust against existing schemas.

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Enums (Safe handling)
DO $$ BEGIN
    CREATE TYPE public.app_role AS ENUM ('admin', 'editor', 'client');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Tables Setup (Idempotent with Column Checks)

-- Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'client',
  name TEXT,
  username TEXT UNIQUE,
  bio TEXT,
  verified BOOLEAN DEFAULT false,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Ensure columns exist (in case table already existed)
DO $$ BEGIN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role app_role NOT NULL DEFAULT 'client';
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS name TEXT;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT false;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

-- Editors
CREATE TABLE IF NOT EXISTS public.editors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  skills TEXT,
  rating NUMERIC(2,1) DEFAULT 5.0,
  featured BOOLEAN DEFAULT false,
  starting_price NUMERIC(10,2) DEFAULT 50
);

-- Portfolios
CREATE TABLE IF NOT EXISTS public.portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  editor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  media_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL DEFAULT 'approach',
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Site Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name TEXT DEFAULT 'SB Workflow',
  hero_title TEXT,
  hero_subtitle TEXT,
  glass_intensity NUMERIC DEFAULT 10,
  glow_color TEXT DEFAULT '#FFFFFF',
  theme_mode TEXT DEFAULT 'oled',
  accent_color TEXT DEFAULT '#FFFFFF'
);

-- Ensure site_settings columns
DO $$ BEGIN
    ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS theme_mode TEXT DEFAULT 'oled';
    ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS glass_intensity NUMERIC DEFAULT 10;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

-- 4. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.editors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- 5. Policies (Drop first to avoid conflicts if re-running)

-- Profiles Policies
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Editors Policies
DROP POLICY IF EXISTS "Editors are viewable by everyone" ON public.editors;
CREATE POLICY "Editors are viewable by everyone" ON public.editors FOR SELECT USING (true);

DROP POLICY IF EXISTS "Editors can update own data" ON public.editors;
CREATE POLICY "Editors can update own data" ON public.editors FOR UPDATE USING (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Editors can insert own data" ON public.editors;
CREATE POLICY "Editors can insert own data" ON public.editors FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Portfolios Policies
DROP POLICY IF EXISTS "Portfolios are viewable by everyone" ON public.portfolios;
CREATE POLICY "Portfolios are viewable by everyone" ON public.portfolios FOR SELECT USING (true);

DROP POLICY IF EXISTS "Editors can manage own portfolio" ON public.portfolios;
CREATE POLICY "Editors can manage own portfolio" ON public.portfolios FOR ALL USING (auth.uid() = editor_id);

-- Notifications Policies
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = receiver_id);

DROP POLICY IF EXISTS "Users can send notifications" ON public.notifications;
CREATE POLICY "Users can send notifications" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = receiver_id);

-- Site Settings Policies
DROP POLICY IF EXISTS "Site settings are viewable by everyone" ON public.site_settings;
CREATE POLICY "Site settings are viewable by everyone" ON public.site_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage settings" ON public.site_settings;
CREATE POLICY "Admins can manage settings" ON public.site_settings FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

-- 6. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_editors_featured ON public.editors(featured);
CREATE INDEX IF NOT EXISTS idx_editors_rating ON public.editors(rating DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- 7. Triggers (Robust Version)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role public.app_role;
  role_text text;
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

  INSERT INTO public.profiles (id, name, role, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'New User'),
    user_role,
    NULL -- Explicitly set NULL for username to avoid unique constraint issues until set
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Fallback to ensure user creation doesn't fail even if profile creation errors
  -- Log error in a real system, here we just try a minimal insert or do nothing
  RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. Seed Default Settings
INSERT INTO public.site_settings (site_name, hero_title, glass_intensity, glow_color, theme_mode, accent_color)
SELECT 'Glass Canvas Pro', 'Find the Perfect Creative Editor', 10, '#FFFFFF', 'oled', '#FFFFFF'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

-- 9. Permissions Fixes
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- 10. ADMIN PROMOTION
-- Replace 'YOUR_EMAIL_HERE' with your actual email address
DO $$
DECLARE
  target_email TEXT := 'YOUR_EMAIL_HERE'; -- <--- CHANGE THIS TO YOUR EMAIL
BEGIN
  -- Update profile role to admin for the user with the matching email in auth.users
  UPDATE public.profiles
  SET role = 'admin'
  WHERE id IN (
    SELECT id FROM auth.users WHERE email = target_email
  );
END $$;
