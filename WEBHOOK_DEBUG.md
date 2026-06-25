# 🔧 Webhook Debugging Guide

## Current Error
The webhook integration is returning an error. The improved error handling will now show detailed logs to help diagnose the issue.

## Step 1: Test Webhook Health

Visit this URL in your browser while the dev server is running:
```
http://localhost:3000/api/chat/webhook
```

This will perform a health check on the webhook and show:
- ✅ If the webhook is reachable
- 📡 The HTTP status code from the webhook
- 📝 A sample of the webhook's response

## Step 2: Check Server Logs

When you send a message in the chat, check your terminal where `npm run dev:all` is running. You should see detailed logs like:

```
📨 Webhook API called with: { message: "your question", userId: "..." }
🚀 Sending to webhook: https://glowing-amusing-stinkbug.ngrok-free.app/webhook/LawAndConsitutions
📦 Payload: { message: "...", userId: "...", timestamp: "..." }
📡 Webhook response status: 200
📄 Response content-type: application/json
✅ Webhook response data: { ... }
```

## Step 3: Check Browser Console

Open Browser DevTools (F12) and look for:

```
🔍 Sending message to webhook: your question
📡 Response status: 200
✅ Received webhook response: { ... }
📝 Extracted response text: ...
```

## Common Issues & Solutions

### Issue 1: Connection Refused / Network Error
**Symptoms:**
```
❌ Webhook API error: fetch failed
Error: connect ECONNREFUSED
```

**Solutions:**
- ✅ Check if ngrok tunnel is active
- ✅ Verify the webhook URL is correct
- ✅ Test the webhook URL directly with curl:
  ```bash
  curl -X POST https://glowing-amusing-stinkbug.ngrok-free.app/webhook/LawAndConsitutions \
    -H "Content-Type: application/json" \
    -d '{"message": "test", "userId": "test", "timestamp": "2025-10-15T12:00:00Z"}'
  ```

### Issue 2: 404 Not Found
**Symptoms:**
```
📡 Webhook response status: 404
❌ Webhook error response: Not Found
```

**Solutions:**
- ✅ Verify the webhook endpoint path is correct
- ✅ Check if the endpoint is `/webhook/LawAndConsitutions` or `/webhook/LawAndConstitutions` (check spelling)
- ✅ Confirm the ngrok tunnel is pointing to the right service

### Issue 3: 500 Internal Server Error
**Symptoms:**
```
📡 Webhook response status: 500
❌ Webhook error response: Internal Server Error
```

**Solutions:**
- ✅ Check the webhook server logs for errors
- ✅ Verify the webhook expects the payload format:
  ```json
  {
    "message": "user question",
    "userId": "uuid",
    "timestamp": "2025-10-15T12:00:00.000Z"
  }
  ```
- ✅ Make sure the webhook returns JSON with a `response` field

### Issue 4: CORS Error
**Symptoms:**
```
Access to fetch at '...' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solutions:**
- ✅ This shouldn't happen since we're using a server-side API route
- ✅ If it does, ensure you're calling `/api/chat/webhook` not the ngrok URL directly
- ✅ The API route acts as a proxy to avoid CORS issues

### Issue 5: Unexpected Response Format
**Symptoms:**
```
📝 Extracted response text: [object Object]
```

**Solutions:**
- ✅ Check the webhook response structure in the logs
- ✅ Update the response extraction in `generateLawResponse()` to match your webhook's format
- ✅ The webhook should return:
  ```json
  {
    "response": "AI answer here"
  }
  ```
  Or one of these alternative fields: `message`, `text`, or nested `data.response`

## Step 4: Manual Webhook Test

You can test the webhook API directly using curl:

```bash
# Test from your terminal
curl -X POST http://localhost:3000/api/chat/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is IPC Section 420?",
    "userId": "test-user-123"
  }'
```

Expected response:
```json
{
  "success": true,
  "response": "AI response here",
  "data": { ... }
}
```

## Step 5: Check Webhook Requirements

Make sure your webhook:

1. **Accepts POST requests** with JSON body
2. **Returns JSON** with a `response` field
3. **Handles the payload format:**
   ```json
   {
     "message": "user question",
     "userId": "user-id",
     "timestamp": "ISO-8601 timestamp"
   }
   ```
4. **Returns 200 status** on success
5. **Has proper CORS headers** (if needed)

## Example Webhook Response Formats

Your webhook can return any of these formats:

### Format 1 (Recommended):
```json
{
  "response": "The answer to your question is..."
}
```

### Format 2:
```json
{
  "message": "The answer to your question is..."
}
```

### Format 3:
```json
{
  "text": "The answer to your question is..."
}
```

### Format 4 (Nested):
```json
{
  "data": {
    "response": "The answer to your question is..."
  }
}
```

All of these will work with the current implementation.

## Debugging Checklist

- [ ] ngrok tunnel is active and running
- [ ] Webhook URL is correct (check for typos)
- [ ] Webhook endpoint exists and accepts POST
- [ ] Webhook returns JSON (not HTML or plain text)
- [ ] Webhook response includes `response` or `message` field
- [ ] Server logs show detailed information
- [ ] Browser console shows detailed information
- [ ] Health check endpoint returns success
- [ ] Manual curl test works

## Getting More Help

If you're still stuck, provide:
1. The output from `http://localhost:3000/api/chat/webhook` (health check)
2. Server terminal logs when sending a message
3. Browser console logs when sending a message
4. The result of the manual curl test above

## Files to Check

- **API Route:** `src/app/api/chat/webhook/route.ts`
- **Frontend:** `src/app/(dashboard)/lawyer/ai-assistant/page.tsx`
- **Webhook URL:** Line 3 of `src/app/api/chat/webhook/route.ts`
