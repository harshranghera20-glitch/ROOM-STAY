#!/bin/bash
# RoomStay - One Click Startup Script for Mac M4
echo "============================================="
echo "  Starting RoomStay (Frontend + Python Backend) "
echo "  Built for Harsh & Vansh                      "
echo "============================================="

# 1. Setup Python Virtual Environment
if [ ! -d "venv" ]; then
    echo "Creating lightweight Python virtual environment..."
    python3 -m venv venv
fi
source venv/bin/activate
pip install -q fastapi uvicorn pydantic qrcode[pil] pillow

# 2. Start Python Backend in background
echo "Starting Python Backend on http://localhost:8000..."
python3 python_backend/app.py &
BACKEND_PID=$!

# 3. Start Vite Frontend
echo "Installing frontend packages..."
npm install
echo "Launching RoomStay on http://localhost:3000..."
npm run dev

kill $BACKEND_PID
