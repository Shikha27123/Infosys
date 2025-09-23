#!/usr/bin/env python3
"""
Main application runner for Emotion Detection Music App
"""

import os
import sys
import subprocess
import time
import threading
import webbrowser
from pathlib import Path

def run_command(command, description, cwd=None):
    """Run a command in a separate thread"""
    def target():
        print(f"🔄 {description}...")
        try:
            process = subprocess.Popen(
                command,
                shell=True,
                cwd=cwd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            
            for line in iter(process.stdout.readline, ''):
                print(f"[{description}] {line.strip()}")
            
            process.wait()
            if process.returncode != 0:
                print(f"❌ {description} failed with return code {process.returncode}")
            else:
                print(f"✅ {description} completed successfully")
        except Exception as e:
            print(f"❌ {description} error: {e}")
    
    thread = threading.Thread(target=target)
    thread.daemon = True
    thread.start()
    return thread

def check_dependencies():
    """Check if all dependencies are installed"""
    print("🔍 Checking dependencies...")
    
    # Check Python
    try:
        result = subprocess.run("python --version", shell=True, capture_output=True, text=True)
        print(f"✅ Python: {result.stdout.strip()}")
    except:
        print("❌ Python not found")
        return False
    
    # Check Node.js
    try:
        result = subprocess.run("node --version", shell=True, capture_output=True, text=True)
        print(f"✅ Node.js: {result.stdout.strip()}")
    except:
        print("❌ Node.js not found")
        return False
    
    # Check if backend dependencies are installed
    backend_venv = Path("backend/venv")
    if not backend_venv.exists():
        print("❌ Backend virtual environment not found")
        print("Run: python setup_backend.py")
        return False
    
    # Check if frontend dependencies are installed
    frontend_node_modules = Path("frontend/node_modules")
    if not frontend_node_modules.exists():
        print("❌ Frontend dependencies not found")
        print("Run: python setup_frontend.py")
        return False
    
    print("✅ All dependencies are ready")
    return True

def check_spotify_config():
    """Check if Spotify is configured"""
    env_file = Path("backend/.env")
    if not env_file.exists():
        print("⚠️  Spotify not configured - music recommendations will use fallback tracks")
        return False
    
    with open(env_file, 'r') as f:
        content = f.read()
        if "your_spotify_client_id" in content:
            print("⚠️  Spotify not configured - music recommendations will use fallback tracks")
            return False
    
    print("✅ Spotify configured")
    return True

def run_application():
    """Run both backend and frontend"""
    print("🚀 Starting Emotion Detection Music App")
    print("=" * 50)
    
    # Check dependencies
    if not check_dependencies():
        print("\n❌ Setup incomplete. Please run setup scripts first:")
        print("python setup_backend.py")
        print("python setup_frontend.py")
        return False
    
    # Check Spotify configuration
    check_spotify_config()
    
    print("\n🔄 Starting services...")
    
    # Determine the correct commands based on OS
    if os.name == 'nt':  # Windows
        backend_cmd = "backend\\venv\\Scripts\\python backend\\main.py"
        frontend_cmd = "cd frontend && npm start"
    else:  # macOS/Linux
        backend_cmd = "backend/venv/bin/python backend/main.py"
        frontend_cmd = "cd frontend && npm start"
    
    # Start backend
    backend_thread = run_command(backend_cmd, "Backend API")
    
    # Wait a bit for backend to start
    print("⏳ Waiting for backend to start...")
    time.sleep(5)
    
    # Start frontend
    frontend_thread = run_command(frontend_cmd, "Frontend App")
    
    # Wait a bit for frontend to start
    print("⏳ Waiting for frontend to start...")
    time.sleep(10)
    
    # Open browser
    print("🌐 Opening browser...")
    webbrowser.open("http://localhost:3000")
    
    print("\n🎉 Application is running!")
    print("📱 Frontend: http://localhost:3000")
    print("🔧 Backend API: http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")
    print("\nPress Ctrl+C to stop the application")
    
    try:
        # Keep the main thread alive
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Shutting down application...")
        print("✅ Application stopped")
    
    return True

if __name__ == "__main__":
    success = run_application()
    sys.exit(0 if success else 1)
