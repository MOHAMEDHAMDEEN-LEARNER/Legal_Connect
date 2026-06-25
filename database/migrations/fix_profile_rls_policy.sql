-- Fix RLS policies for profiles table to allow upsert operations

-- Add INSERT policy for profiles (allows users to insert their own profile if it doesn't exist)
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Note: This policy is needed because the upsert operation requires both INSERT and UPDATE permissions
-- The existing UPDATE policy already allows users to update their own profile
