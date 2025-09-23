#!/usr/bin/env python3
"""
Backend setup script for Emotion Detection Music App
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

def check_python_version():
    """Check if Python version is compatible"""
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print("❌ Python 3.8 or higher is required")
        print(f"Current version: {version.major}.{version.minor}.{version.micro}")
        return False
    print(f"✅ Python version {version.major}.{version.minor}.{version.micro} is compatible")
    return True

def setup_backend():
    """Setup the backend environment"""
    print("🚀 Setting up Emotion Detection Music App Backend")
    print("=" * 50)
    
    # Check Python version
    if not check_python_version():
        return False
    
    # Change to backend directory
    backend_dir = os.path.join(os.getcwd(), "backend")
    if not os.path.exists(backend_dir):
        print(f"❌ Backend directory not found: {backend_dir}")
        return False
    
    os.chdir(backend_dir)
    print(f"📁 Working in directory: {os.getcwd()}")
    
    # Create virtual environment
    if not run_command("python -m venv venv", "Creating virtual environment"):
        return False
    
    # Activate virtual environment and install dependencies
    if platform.system() == "Windows":
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
    else:
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"
    
    # Install dependencies
    if not run_command(f"{pip_cmd} install --upgrade pip", "Upgrading pip"):
        return False
    
    if not run_command(f"{pip_cmd} install -r requirements.txt", "Installing Python dependencies"):
        return False
    
    # Create .env file if it doesn't exist
    env_file = ".env"
    if not os.path.exists(env_file):
        print(f"\n📝 Creating {env_file} file...")
        with open(env_file, "w") as f:
            f.write("SPOTIFY_CLIENT_ID=your_spotify_client_id\n")
            f.write("SPOTIFY_CLIENT_SECRET=your_spotify_client_secret\n")
            f.write("SPOTIFY_REDIRECT_URI=http://localhost:3000/callback\n")
        print(f"✅ Created {env_file} file")
        print("⚠️  Please update the Spotify credentials in the .env file")
    
    print("\n🎉 Backend setup completed successfully!")
    print("\n📋 Next steps:")
    print("1. Update your Spotify credentials in backend/.env")
    print("2. Run: python main.py")
    print("3. The API will be available at http://localhost:8000")
    
    return True

if __name__ == "__main__":
    success = setup_backend()
    sys.exit(0 if success else 1)
