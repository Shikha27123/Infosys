#!/usr/bin/env python3
"""
Frontend setup script for Emotion Detection Music App
"""

import os
import sys
import subprocess
import platform

def run_command(command, description):
    """Run a command and handle errors"""
    print(f"\n🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed:")
        print(f"Error: {e.stderr}")
        return False

def check_node_version():
    """Check if Node.js version is compatible"""
    try:
        result = subprocess.run("node --version", shell=True, capture_output=True, text=True)
        version = result.stdout.strip()
        print(f"✅ Node.js version {version} found")
        return True
    except:
        print("❌ Node.js not found. Please install Node.js 16 or higher")
        return False

def check_npm_version():
    """Check if npm is available"""
    try:
        result = subprocess.run("npm --version", shell=True, capture_output=True, text=True)
        version = result.stdout.strip()
        print(f"✅ npm version {version} found")
        return True
    except:
        print("❌ npm not found. Please install npm")
        return False

def setup_frontend():
    """Setup the frontend environment"""
    print("🚀 Setting up Emotion Detection Music App Frontend")
    print("=" * 50)
    
    # Check Node.js and npm
    if not check_node_version() or not check_npm_version():
        return False
    
    # Change to frontend directory
    frontend_dir = os.path.join(os.getcwd(), "frontend")
    if not os.path.exists(frontend_dir):
        print(f"❌ Frontend directory not found: {frontend_dir}")
        return False
    
    os.chdir(frontend_dir)
    print(f"📁 Working in directory: {os.getcwd()}")
    
    # Install dependencies
    if not run_command("npm install", "Installing npm dependencies"):
        return False
    
    # Create .env file for frontend
    env_file = ".env"
    if not os.path.exists(env_file):
        print(f"\n📝 Creating {env_file} file...")
        with open(env_file, "w") as f:
            f.write("REACT_APP_API_URL=http://localhost:8000\n")
        print(f"✅ Created {env_file} file")
    
    print("\n🎉 Frontend setup completed successfully!")
    print("\n📋 Next steps:")
    print("1. Make sure the backend is running on http://localhost:8000")
    print("2. Run: npm start")
    print("3. The app will be available at http://localhost:3000")
    
    return True

if __name__ == "__main__":
    success = setup_frontend()
    sys.exit(0 if success else 1)
