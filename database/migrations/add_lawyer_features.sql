-- Migration: Add lawyer dashboard features
-- Description: Creates tables for lawyer chat history, case finder, and legal notices

-- Law Chat History Table
CREATE TABLE IF NOT EXISTS law_chat_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lawyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    response TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Case Chat History Table
CREATE TABLE IF NOT EXISTS case_chat_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lawyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    response_cases JSONB DEFAULT '[]'::jsonb,
    linked_case_id UUID REFERENCES cases(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Legal Notices Table (for analyzer feature)
CREATE TABLE IF NOT EXISTS legal_notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lawyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    client_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    document_name TEXT NOT NULL,
    document_url TEXT NOT NULL,
    analysis_status TEXT DEFAULT 'pending' CHECK (analysis_status IN ('pending', 'analyzing', 'completed', 'failed')),
    extracted_data JSONB DEFAULT '{}'::jsonb,
    inconsistencies JSONB DEFAULT '[]'::jsonb,
    summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    analyzed_at TIMESTAMP WITH TIME ZONE
);

-- Lawyer Feedback Table (for ratings feature)
CREATE TABLE IF NOT EXISTS lawyer_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lawyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    case_id UUID REFERENCES cases(id) ON DELETE SET NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    lawyer_reply TEXT,
    replied_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_law_chat_lawyer ON law_chat_history(lawyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_case_chat_lawyer ON case_chat_history(lawyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_legal_notices_lawyer ON legal_notices(lawyer_id, analysis_status);
CREATE INDEX IF NOT EXISTS idx_lawyer_feedback_lawyer ON lawyer_feedback(lawyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lawyer_feedback_rating ON lawyer_feedback(lawyer_id, rating);

-- Enable Row Level Security
ALTER TABLE law_chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policies for law_chat_history
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'law_chat_history' AND policyname = 'Lawyers can view own chat history'
    ) THEN
        CREATE POLICY "Lawyers can view own chat history"
            ON law_chat_history FOR SELECT
            USING (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'law_chat_history' AND policyname = 'Lawyers can insert own chat history'
    ) THEN
        CREATE POLICY "Lawyers can insert own chat history"
            ON law_chat_history FOR INSERT
            WITH CHECK (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'law_chat_history' AND policyname = 'Lawyers can delete own chat history'
    ) THEN
        CREATE POLICY "Lawyers can delete own chat history"
            ON law_chat_history FOR DELETE
            USING (auth.uid() = lawyer_id);
    END IF;
END $$;

-- RLS Policies for case_chat_history
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'case_chat_history' AND policyname = 'Lawyers can view own case chat history'
    ) THEN
        CREATE POLICY "Lawyers can view own case chat history"
            ON case_chat_history FOR SELECT
            USING (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'case_chat_history' AND policyname = 'Lawyers can insert own case chat history'
    ) THEN
        CREATE POLICY "Lawyers can insert own case chat history"
            ON case_chat_history FOR INSERT
            WITH CHECK (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'case_chat_history' AND policyname = 'Lawyers can delete own case chat history'
    ) THEN
        CREATE POLICY "Lawyers can delete own case chat history"
            ON case_chat_history FOR DELETE
            USING (auth.uid() = lawyer_id);
    END IF;
END $$;

-- RLS Policies for legal_notices
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'legal_notices' AND policyname = 'Lawyers can view own legal notices'
    ) THEN
        CREATE POLICY "Lawyers can view own legal notices"
            ON legal_notices FOR SELECT
            USING (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'legal_notices' AND policyname = 'Lawyers can insert own legal notices'
    ) THEN
        CREATE POLICY "Lawyers can insert own legal notices"
            ON legal_notices FOR INSERT
            WITH CHECK (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'legal_notices' AND policyname = 'Lawyers can update own legal notices'
    ) THEN
        CREATE POLICY "Lawyers can update own legal notices"
            ON legal_notices FOR UPDATE
            USING (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'legal_notices' AND policyname = 'Lawyers can delete own legal notices'
    ) THEN
        CREATE POLICY "Lawyers can delete own legal notices"
            ON legal_notices FOR DELETE
            USING (auth.uid() = lawyer_id);
    END IF;
END $$;

-- RLS Policies for lawyer_feedback
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lawyer_feedback' AND policyname = 'Lawyers can view own feedback'
    ) THEN
        CREATE POLICY "Lawyers can view own feedback"
            ON lawyer_feedback FOR SELECT
            USING (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lawyer_feedback' AND policyname = 'Clients can insert feedback for lawyers'
    ) THEN
        CREATE POLICY "Clients can insert feedback for lawyers"
            ON lawyer_feedback FOR INSERT
            WITH CHECK (auth.uid() = client_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lawyer_feedback' AND policyname = 'Lawyers can update own feedback replies'
    ) THEN
        CREATE POLICY "Lawyers can update own feedback replies"
            ON lawyer_feedback FOR UPDATE
            USING (auth.uid() = lawyer_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lawyer_feedback' AND policyname = 'Clients can view own feedback'
    ) THEN
        CREATE POLICY "Clients can view own feedback"
            ON lawyer_feedback FOR SELECT
            USING (auth.uid() = client_id);
    END IF;
END $$;
