-- Quick Check and Fix Script
-- Run this in Supabase SQL Editor while logged in as your lawyer account

-- 1. Check your current user and role
SELECT 
    id,
    email,
    role,
    full_name
FROM public.profiles
WHERE id = auth.uid();

-- 2. Check if lawyer_profiles table has the correct column
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'lawyer_profiles';

-- 3. Check if you have a lawyer profile
SELECT * 
FROM public.lawyer_profiles 
WHERE lawyer_id = auth.uid();

-- 4. If you don't have a lawyer profile, create one manually
INSERT INTO public.lawyer_profiles (lawyer_id, specialization, years_of_experience, consultation_fee, bio)
VALUES (
    auth.uid(),
    ARRAY['Criminal Law', 'Civil Law'],  -- Change these as needed
    0,
    0,
    ''
)
ON CONFLICT (lawyer_id) DO NOTHING;

-- 5. Verify it was created
SELECT * 
FROM public.lawyer_profiles 
WHERE lawyer_id = auth.uid();
