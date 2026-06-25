# Quick Start Guide

## Automatic Startup (Recommended)

Run **ONE** command to start both Flask API and Next.js:

```bash
npm run dev:all
```

This will automatically:
- ✅ Start Flask API on http://localhost:5001
- ✅ Start Next.js on http://localhost:3000
- ✅ Both run in parallel

Press `Ctrl+C` to stop both servers.

## Alternative: Shell Script

```bash
./start-all.sh
```

## Manual Startup (if needed)

**Terminal 1 - Flask API:**
```bash
cd model
python3 flask_api_prod.py
```

**Terminal 2 - Next.js:**
```bash
npm run dev
```

## Testing the AI Predictor

1. Go to http://localhost:3000
2. Login as client or lawyer
3. Navigate to "AI Insights" or "Case Predictions & Insights"
4. Click example buttons or enter case details
5. Click "🔮 Predict Outcome"

## Troubleshooting

**If prediction fails:**
- Make sure both servers are running
- Check Flask API is on port 5001: http://localhost:5001/health
- Check console for errors

**Port conflicts:**
- Flask uses port 5001 (avoiding macOS AirPlay on 5000)
- Next.js uses port 3000
