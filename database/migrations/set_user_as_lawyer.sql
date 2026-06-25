-- Set Your Current User as a Lawyer
-- Run this while logged into Supabase with the account you want to convert

-- Step 1: Update your role to 'lawyer' (uses currently authenticated user)
UPDATE public.profiles 
SET role = 'lawyer',
    updated_at = NOW()
WHERE id = auth.uid();

-- Step 2: Create lawyer profile if it doesn't exist
INSERT INTO public.lawyer_profiles (lawyer_id, specialization, years_of_experience, consultation_fee, bio)
VALUES (
    auth.uid(),
    ARRAY['Criminal Law']::TEXT[],
    0,
    0,
    ''
)
ON CONFLICT (lawyer_id) DO NOTHING;

-- Step 3: Verify the changes
SELECT 
    p.id,
    p.email,
    p.full_name,
    p.role,
    lp.specialization,
    lp.years_of_experience,
    lp.consultation_fee
FROM public.profiles p
LEFT JOIN public.lawyer_profiles lp ON lp.lawyer_id = p.id
WHERE p.id = auth.uid();
