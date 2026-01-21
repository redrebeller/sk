-- Migration to optimize performance and ensure schema integrity for OLED Glassy UI

-- Add indexes for common queries if they don't exist
CREATE INDEX IF NOT EXISTS idx_editors_featured ON public.editors(featured);
CREATE INDEX IF NOT EXISTS idx_editors_rating ON public.editors(rating DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- Ensure site_settings has correct columns for theming (optional, but good for admin control)
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS theme_mode TEXT DEFAULT 'oled';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS accent_color TEXT DEFAULT '#FFFFFF';

-- Update existing settings to reflect OLED theme defaults
UPDATE public.site_settings 
SET 
  glass_intensity = 10,
  glow_color = '#FFFFFF',
  theme_mode = 'oled',
  accent_color = '#FFFFFF'
WHERE id IN (SELECT id FROM public.site_settings LIMIT 1);

-- If no settings exist, insert default OLED settings
INSERT INTO public.site_settings (site_name, hero_title, glass_intensity, glow_color, theme_mode, accent_color)
SELECT 'Glass Canvas Pro', 'Find the Perfect Creative Editor', 10, '#FFFFFF', 'oled', '#FFFFFF'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

-- Fix potential permission issues (Fix all errors)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;
