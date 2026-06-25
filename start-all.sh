#!/bin/bash

echo "🚀 Starting Legal Connect Application..."
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3 first."
    exit 1
fi

# Check if required Python packages are installed
echo "📦 Checking Python dependencies..."
python3 -c "import flask, flask_cors, joblib, numpy, sklearn" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  Installing required Python packages..."
    pip3 install flask flask-cors joblib numpy scikit-learn
fi

# Start Flask API in background
echo "🐍 Starting Flask API on port 5001..."
cd model
python3 flask_api_prod.py &
FLASK_PID=$!
cd ..

# Wait for Flask to start
sleep 3

# Start Next.js
echo ""
echo "⚛️  Starting Next.js development server..."
npm run dev &
NEXTJS_PID=$!

echo ""
echo "✅ Application started!"
echo "   - Next.js: http://localhost:3000"
echo "   - Flask API: http://localhost:5001"
echo ""
echo "Press Ctrl+C to stop all services"

# Trap Ctrl+C and cleanup
trap 'echo ""; echo "🛑 Stopping all services..."; kill $FLASK_PID $NEXTJS_PID 2>/dev/null; exit 0' INT TERM

# Wait for both processes
wait
