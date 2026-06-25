# Legal Connect Database Schema

This directory contains the database schema for Legal Connect.

## Setup Instructions

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard/project/jlvbbvoebexfxkxnyjup

2. **Navigate to SQL Editor**

3. **Copy and paste the contents of `schema.sql`** into the SQL Editor

4. **Run the SQL** to create all tables, indexes, RLS policies, and triggers

## Database Structure

### Core Tables

- **profiles**: User profiles (extends Supabase auth.users)
- **lawyer_profiles**: Additional information for lawyers
- **cases**: Legal cases
- **documents**: Case documents and files
- **case_insights**: AI-generated insights and predictions
- **consultation_requests**: Requests for lawyer consultations
- **ratings**: Lawyer ratings and reviews
- **messages**: Chat/messaging between users
- **research_documents**: Document library for researchers
- **notifications**: User notifications

### Key Features

- ✅ Row Level Security (RLS) enabled on all tables
- ✅ Automatic profile creation on user signup
- ✅ Automatic timestamp updates
- ✅ Role-based access control
- ✅ Indexes for optimal performance

## Environment Variables

Make sure `.env.local` contains:
```
NEXT_PUBLIC_SUPABASE_URL=https://jlvbbvoebexfxkxnyjup.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## TypeScript Types

After creating the schema, you can generate TypeScript types:

```bash
npx supabase gen types typescript --project-id jlvbbvoebexfxkxnyjup > src/types/database.types.ts
```
