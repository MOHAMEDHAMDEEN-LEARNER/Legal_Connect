# Database Setup Guide

## Prerequisites
- Supabase account (free tier works)
- Project created in Supabase

## Step 1: Run Main Schema

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy and paste the contents of `database/schema.sql`
5. Click **Run** to execute

This will create:
- `profiles` table
- `lawyer_profiles` table
- `cases` table
- `consultation_requests` table
- `documents` table
- `ratings` table
- `legal_questions` table (for client Q&A)
- All necessary RLS policies
- Triggers for timestamps

## Step 2: Run Lawyer Features Migration

1. In the same SQL Editor
2. Create a new query
3. Copy and paste the contents of `database/migrations/add_lawyer_features.sql`
4. Click **Run** to execute

This will create:
- `law_chat_history` table (for AI assistant - Laws tab)
- `case_chat_history` table (for AI assistant - Cases tab)
- `legal_notices` table (for document analyzer)
- `lawyer_feedback` table (for ratings & feedback)
- All necessary RLS policies and indexes

## Step 3: Verify Tables

Run this query to verify all tables exist:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see:
- ✓ cases
- ✓ case_chat_history
- ✓ consultation_requests
- ✓ documents
- ✓ law_chat_history
- ✓ lawyer_feedback
- ✓ lawyer_profiles
- ✓ legal_notices
- ✓ legal_questions
- ✓ profiles
- ✓ ratings

## Step 4: Test Data (Optional)

### Create a Test Lawyer Profile

```sql
-- First, get your user ID
SELECT id, email FROM auth.users;

-- Insert lawyer profile (replace 'your-user-id' with actual ID)
INSERT INTO lawyer_profiles (lawyer_id, specialization, years_of_experience, consultation_fee, bio, verification_status)
VALUES 
  ('your-user-id', 
   ARRAY['Criminal Law', 'Civil Law'], 
   5, 
   2000, 
   'Experienced lawyer specializing in criminal and civil law', 
   'verified');
```

### Create Test Cases

```sql
-- Create a test case
INSERT INTO cases (lawyer_id, client_id, case_id, title, description, status, case_type)
VALUES 
  ('your-lawyer-id', 
   'some-client-id', 
   'CASE-2025-001', 
   'Property Dispute Case', 
   'Case regarding property ownership dispute', 
   'active', 
   'Property Law');
```

### Create Test Feedback

```sql
-- Add sample feedback
INSERT INTO lawyer_feedback (lawyer_id, client_id, rating, comment)
VALUES 
  ('your-lawyer-id', 
   'some-client-id', 
   5, 
   'Excellent service! Very professional and knowledgeable.');
```

## Troubleshooting

### Issue: "relation does not exist"
**Solution:** Make sure you ran both SQL migration files in order.

### Issue: "row-level security policy violation"
**Solution:** Ensure you're logged in and the policies match your user ID.

### Issue: "foreign key constraint violation"
**Solution:** Make sure parent records (profiles, users) exist before creating child records.

## Database Schema Overview

### Core Tables
- **profiles**: Basic user information
- **lawyer_profiles**: Lawyer-specific data (specialization, fees, etc.)

### Case Management
- **cases**: All legal cases
- **consultation_requests**: Pending consultation requests
- **documents**: Uploaded documents

### AI Features
- **law_chat_history**: Chat history for Laws & Constitution tab
- **case_chat_history**: Chat history for Case Finder tab
- **legal_notices**: Uploaded documents for analysis

### Feedback
- **lawyer_feedback**: Client ratings and reviews
- **ratings**: General ratings (may overlap with lawyer_feedback)

### Client Features
- **legal_questions**: Client Q&A history

## Next Steps

After setting up the database:

1. **Update your `.env.local`** file with Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

2. **Test the connection** by logging into the app and checking if data loads

3. **Create test data** using the SQL queries above

4. **Verify all features work**:
   - ✓ Lawyer Dashboard shows stats
   - ✓ My Cases page displays cases
   - ✓ AI Assistant saves chat history
   - ✓ Document Analyzer uploads work
   - ✓ Profile page loads data
   - ✓ Ratings & Feedback displays reviews

## Support

If you encounter issues:
1. Check Supabase logs (Logs & Analytics section)
2. Verify RLS policies are enabled
3. Ensure user authentication is working
4. Check browser console for errors
