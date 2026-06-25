# Quick Fix for Lawyer Profile

## Problem
The lawyer profile was using `user_id` instead of `lawyer_id`, causing it to fetch client profile data.

## Solution

### Step 1: Run the Fix Migration

Go to Supabase SQL Editor and run this file:
```
database/migrations/fix_lawyer_profiles.sql
```

This will:
- Rename `user_id` to `lawyer_id` in the `lawyer_profiles` table
- Update all RLS policies
- Add proper constraints

### Step 2: Verify the Fix

Run this query to check:
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'lawyer_profiles';
```

You should see `lawyer_id` (not `user_id`) in the results.

### Step 3: Test Your Profile

1. Log in as a lawyer
2. Go to `/lawyer/profile`
3. Your profile should now load correctly
4. Fill in your lawyer-specific details:
   - Specialization
   - Years of experience
   - Consultation fee
   - Bio

### Step 4: Save Your Profile

Click "Save Changes" and the data will be saved to `lawyer_profiles` table with your `lawyer_id`.

## What Changed

**Before:**
```sql
CREATE TABLE lawyer_profiles (
  user_id UUID ...  -- Wrong! This was generic
)
```

**After:**
```sql
CREATE TABLE lawyer_profiles (
  lawyer_id UUID ...  -- Correct! Lawyer-specific
)
```

## Database Structure

Now you have:
- `profiles` table = Basic info for ALL users (client, lawyer, researcher)
- `lawyer_profiles` table = Lawyer-ONLY info (specialization, fees, etc.)

The lawyer profile page fetches from BOTH tables and combines them.
