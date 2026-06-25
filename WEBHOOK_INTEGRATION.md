# Webhook Integration Test Guide

## Overview
The Legal AI Assistant's "Laws & Constitution" tab now integrates with an external webhook endpoint for AI-powered responses.

## Integration Flow

1. **User sends message** → Frontend (`/lawyer/ai-assistant`)
2. **Frontend calls** → Backend API (`/api/chat/webhook`)
3. **Backend proxies** → External webhook (`https://glowing-amusing-stinkbug.ngrok-free.app/webhook/LawAndConsitutions`)
4. **Webhook responds** → Backend API
5. **Backend returns** → Frontend displays response

## Files Modified

### Created
- `src/app/api/chat/webhook/route.ts` - API route that proxies requests to the ngrok webhook

### Updated
- `src/app/(dashboard)/lawyer/ai-assistant/page.tsx` - Modified `generateLawResponse()` to call webhook API
- `.github/copilot-instructions.md` - Added webhook integration documentation

## Testing Steps

### 1. Start the Development Server
```bash
npm run dev:all
```

### 2. Login as Lawyer
- Navigate to `http://localhost:3000/login`
- Login with a lawyer account

### 3. Access AI Assistant
- Go to `http://localhost:3000/lawyer/ai-assistant`
- Ensure "Laws & Constitution" tab is selected (default)

### 4. Test the Chat
1. Type a legal question in the input field
2. Click send or press Enter
3. The message will be sent to the webhook
4. Response from webhook will be displayed in the chat

### 5. Verify in Browser Console
Open DevTools and check:
- Network tab for `/api/chat/webhook` POST request
- Console for any error messages
- Response payload structure

## Expected Webhook Request Format

```json
{
  "message": "User's question about law",
  "userId": "user-uuid-from-supabase",
  "timestamp": "2025-10-15T12:00:00.000Z"
}
```

## Expected Webhook Response Format

The webhook should return JSON with a `response` field:

```json
{
  "response": "AI-generated answer about law",
  "message": "Alternative response field",
  // ... any other fields
}
```

The frontend will try to extract the response from:
1. `data.response`
2. `data.data.response`
3. Fallback message if none found

## Troubleshooting

### Webhook Not Responding
- Check if ngrok tunnel is active
- Verify the webhook URL is correct
- Check browser console for CORS errors
- Verify webhook endpoint expects POST with JSON body

### Error Messages
- "Message is required" → Frontend not sending message properly
- "Failed to get response from webhook" → Webhook returned non-200 status
- "Internal server error" → Check server logs for details

### Database Errors
If you see "Could not save to database" warnings:
- The chat still works, but history won't be saved
- Check if `law_chat_history` table exists in Supabase
- Verify RLS policies allow lawyer to insert records

## Database Schema Required

Ensure these tables exist in Supabase:

```sql
-- Law chat history table
CREATE TABLE IF NOT EXISTS law_chat_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lawyer_id UUID REFERENCES auth.users(id),
  question TEXT NOT NULL,
  response TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE law_chat_history ENABLE ROW LEVEL SECURITY;

-- Policy for lawyers to insert their own chats
CREATE POLICY "Lawyers can insert own chat"
  ON law_chat_history FOR INSERT
  WITH CHECK (auth.uid() = lawyer_id);

-- Policy for lawyers to view their own chats
CREATE POLICY "Lawyers can view own chat"
  ON law_chat_history FOR SELECT
  USING (auth.uid() = lawyer_id);
```

## Environment Variables

No additional environment variables needed. The webhook URL is hardcoded in:
- `src/app/api/chat/webhook/route.ts`

To change the webhook URL, edit line 3 of that file.

## Next Steps

1. Test with real questions to verify webhook responses
2. Monitor webhook performance and response times
3. Consider adding error retry logic if webhook is unreliable
4. Add loading states and timeout handling
5. Implement webhook response caching if needed

## Related Files

- Frontend: `src/app/(dashboard)/lawyer/ai-assistant/page.tsx`
- API: `src/app/api/chat/webhook/route.ts`
- Database: Check `database/schema.sql` for table definitions
