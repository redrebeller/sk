-- Create job_posts table
CREATE TABLE IF NOT EXISTS public.job_posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    budget TEXT,
    contact_info TEXT NOT NULL,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    expires_at TIMESTAMPTZ DEFAULT (now() + interval '24 hours') NOT NULL
);

-- Enable RLS
ALTER TABLE public.job_posts ENABLE ROW LEVEL SECURITY;

-- Policies for job_posts
CREATE POLICY "Job posts are viewable by everyone"
ON public.job_posts FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can create job posts"
ON public.job_posts FOR INSERT
WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Users can update their own job posts"
ON public.job_posts FOR UPDATE
USING (auth.uid() = client_id);

CREATE POLICY "Users can delete their own job posts"
ON public.job_posts FOR DELETE
USING (auth.uid() = client_id);

-- Storage bucket for job images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('job_images', 'job_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Job images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'job_images');

CREATE POLICY "Authenticated users can upload job images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'job_images' 
    AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their own job images"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'job_images' 
    AND auth.uid() = owner
);

CREATE POLICY "Users can delete their own job images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'job_images' 
    AND auth.uid() = owner
);
