#!/usr/bin/env python3
"""
Python Backend Server Runner
Real-Time Multi-Object Tracking System
"""

import os
import sys
import subprocess
import time
from pathlib import Path

def check_dependencies():
    """Check if all required dependencies are installed"""
    required_packages = [
        'opencv-python',
        'ultralytics',
        'numpy',
        'scipy',
        'scikit-learn',
        'torch',
        'torchvision',
        'flask',
        'flask-cors',
        'flask-socketio'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("❌ Missing required packages:")
        for package in missing_packages:
            print(f"   - {package}")
        print("\n📦 Install missing packages with:")
        print("   pip install -r requirements.txt")
        return False
    
    print("✅ All dependencies are installed")
    return True

def download_yolo_model():
    """Download YOLOv8 model if not present"""
    try:
        from ultralytics import YOLO
        
        model_path = Path.home() / '.ultralytics' / 'models' / 'yolov8n.pt'
        
        if not model_path.exists():
            print("📥 Downloading YOLOv8 model...")
            model = YOLO('yolov8n.pt')  # This will download the model
            print("✅ YOLOv8 model downloaded successfully")
        else:
            print("✅ YOLOv8 model already exists")
            
    except Exception as e:
        print(f"⚠️  Warning: Could not download YOLOv8 model: {e}")
        print("   The model will be downloaded automatically on first run")

def setup_environment():
    """Setup environment variables and directories"""
    # Create necessary directories
    os.makedirs('uploads', exist_ok=True)
    os.makedirs('logs', exist_ok=True)
    
    # Set environment variables
    os.environ.setdefault('FLASK_ENV', 'development')
    os.environ.setdefault('FLASK_DEBUG', '1')
    
    print("✅ Environment setup complete")

def start_server():
    """Start the Python Flask server"""
    print("🚀 Starting Python backend server...")
    print("📍 Server will be available at: http://localhost:5001")
    print("🔗 WebSocket endpoint: ws://localhost:5001")
    print("📊 Health check: http://localhost:5001/api/health")
    print("\n" + "="*50)
    print("Press Ctrl+C to stop the server")
    print("="*50 + "\n")
    
    try:
        # Import and run the Flask app
        from app import app, socketio
        
        # Run the server
        socketio.run(
            app,
            host='0.0.0.0',
            port=5001,
            debug=True,
            allow_unsafe_werkzeug=True
        )
        
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        sys.exit(1)

def main():
    """Main function"""
    print("🤖 Real-Time Multi-Object Tracking System")
    print("🐍 Python Backend Server")
    print("="*50)
    
    # Check if we're in the right directory
    if not Path('app.py').exists():
        print("❌ Error: app.py not found in current directory")
        print("   Please run this script from the backend directory")
        sys.exit(1)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Download YOLOv8 model
    download_yolo_model()
    
    # Setup environment
    setup_environment()
    
    # Start server
    start_server()

if __name__ == "__main__":
    main()
