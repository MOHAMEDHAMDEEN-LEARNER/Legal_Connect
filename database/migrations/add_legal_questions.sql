-- Legal Questions Table for AI Chatbot Feature

-- Drop existing table if you need to recreate it (uncomment if needed)
-- DROP TABLE IF EXISTS public.legal_questions CASCADE;

CREATE TABLE IF NOT EXISTS public.legal_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  ai_answer TEXT,
  context_provided TEXT,
  escalated_to_lawyer BOOLEAN DEFAULT FALSE,
  consultation_id UUID REFERENCES public.consultation_requests(id) ON DELETE SET NULL,
  session_id UUID, -- To group related questions in a conversation
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
DROP INDEX IF EXISTS idx_legal_questions_user_id;
DROP INDEX IF EXISTS idx_legal_questions_session_id;
DROP INDEX IF EXISTS idx_legal_questions_created_at;

CREATE INDEX idx_legal_questions_user_id ON public.legal_questions(user_id);
CREATE INDEX idx_legal_questions_session_id ON public.legal_questions(session_id);
CREATE INDEX idx_legal_questions_created_at ON public.legal_questions(created_at DESC);

-- Enable RLS
ALTER TABLE public.legal_questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users can view their own questions" ON public.legal_questions;
DROP POLICY IF EXISTS "Users can create questions" ON public.legal_questions;
DROP POLICY IF EXISTS "Users can update their own questions" ON public.legal_questions;

CREATE POLICY "Users can view their own questions" ON public.legal_questions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create questions" ON public.legal_questions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own questions" ON public.legal_questions
  FOR UPDATE USING (auth.uid() = user_id);

-- Trigger for updated_at
DROP TRIGGER IF EXISTS update_legal_questions_updated_at ON public.legal_questions;
CREATE TRIGGER update_legal_questions_updated_at BEFORE UPDATE ON public.legal_questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add helpful comment
COMMENT ON TABLE public.legal_questions IS 'Stores questions asked by users to the AI legal chatbot with optional document context and escalation tracking';
