-- Fix lawyer_profiles table to use lawyer_id instead of user_id
-- Run this AFTER running the main schema.sql

-- Step 1: Drop existing policies and constraints
DROP POLICY IF EXISTS "Lawyers can update their own profile" ON public.lawyer_profiles;
DROP POLICY IF EXISTS "Lawyer profiles are viewable by everyone" ON public.lawyer_profiles;
DROP POLICY IF EXISTS "Lawyers can insert their own profile" ON public.lawyer_profiles;
DROP POLICY IF EXISTS "Lawyers can delete their own profile" ON public.lawyer_profiles;

-- Step 2: Rename column if it exists
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_schema = 'public'
               AND table_name = 'lawyer_profiles' 
               AND column_name = 'user_id') THEN
        -- Drop the old foreign key constraint
        ALTER TABLE public.lawyer_profiles 
        DROP CONSTRAINT IF EXISTS lawyer_profiles_user_id_fkey;
        
        -- Rename the column
        ALTER TABLE public.lawyer_profiles 
        RENAME COLUMN user_id TO lawyer_id;
        
        -- Add back the foreign key constraint with new name
        ALTER TABLE public.lawyer_profiles 
        ADD CONSTRAINT lawyer_profiles_lawyer_id_fkey 
        FOREIGN KEY (lawyer_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
        
        -- Add unique constraint
        ALTER TABLE public.lawyer_profiles 
        DROP CONSTRAINT IF EXISTS lawyer_profiles_lawyer_id_unique;
        ALTER TABLE public.lawyer_profiles 
        ADD CONSTRAINT lawyer_profiles_lawyer_id_unique UNIQUE (lawyer_id);
    END IF;
END $$;

-- Step 3: Recreate RLS policies with correct column name
CREATE POLICY "Lawyer profiles are viewable by everyone" 
  ON public.lawyer_profiles
  FOR SELECT USING (true);

CREATE POLICY "Lawyers can insert their own profile" 
  ON public.lawyer_profiles
  FOR INSERT WITH CHECK (auth.uid() = lawyer_id);

CREATE POLICY "Lawyers can update their own profile" 
  ON public.lawyer_profiles
  FOR UPDATE USING (auth.uid() = lawyer_id);

CREATE POLICY "Lawyers can delete their own profile" 
  ON public.lawyer_profiles
  FOR DELETE USING (auth.uid() = lawyer_id);

-- Step 4: Verify the user's role and create lawyer profile if needed
DO $$
DECLARE
    current_user_id UUID;
    user_role TEXT;
BEGIN
    -- Get current authenticated user
    current_user_id := auth.uid();
    
    IF current_user_id IS NOT NULL THEN
        -- Check user's role
        SELECT role INTO user_role 
        FROM public.profiles 
        WHERE id = current_user_id;
        
        -- If user is a lawyer and doesn't have a lawyer_profile, create one
        IF user_role = 'lawyer' THEN
            INSERT INTO public.lawyer_profiles (lawyer_id)
            VALUES (current_user_id)
            ON CONFLICT (lawyer_id) DO NOTHING;
            
            RAISE NOTICE 'Lawyer profile ensured for user: %', current_user_id;
        END IF;
    END IF;
END $$;
