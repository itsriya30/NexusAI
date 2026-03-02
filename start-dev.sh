#!/bin/bash

echo "Starting NexusAI Development Environment..."
echo ""

echo "Starting Backend API on port 5000..."
cd backend
npm start &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 3

echo "Starting Frontend on port 3001..."
cd ../nexusai
PORT=3001 npm start &
FRONTEND_PID=$!

echo ""
echo "✅ NexusAI is running!"
echo "📡 Backend API: http://localhost:5000"
echo "🌐 Frontend App: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user to stop
wait $BACKEND_PID $FRONTEND_PID