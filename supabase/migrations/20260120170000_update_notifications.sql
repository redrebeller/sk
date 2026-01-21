
-- Add content and related_link columns to notifications
ALTER TABLE public.notifications 
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS related_link TEXT;

-- Update RLS policies if needed (usually existing ones cover updates/inserts)
-- Ensure authenticated users can insert notifications (to send them)
CREATE POLICY "Authenticated users can insert notifications"
ON public.notifications
FOR INSERT
WITH CHECK (auth.role() = 'authenticated');
