CREATE TABLE IF NOT EXISTS public.companion_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role         TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.companion_messages ENABLE ROW LEVEL SECURITY;

-- Add RLS Policies
CREATE POLICY "Users can insert their own messages" 
  ON public.companion_messages FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own messages" 
  ON public.companion_messages FOR SELECT 
  USING (auth.uid() = user_id);
