from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import cv2
import numpy as np
import base64
import threading
import time
from datetime import datetime
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key')
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Global variables for tracking
is_processing = False
current_frame = None
tracking_data = {
    'objects': [],
    'counts': {},
    'paths': {}
}

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'system': 'Real-Time MOT System (Simplified)'
    })

@app.route('/api/start-tracking', methods=['POST'])
def start_tracking():
    global is_processing
    
    data = request.get_json()
    video_source = data.get('video_source', 0)  # Default to webcam
    
    if not is_processing:
        is_processing = True
        threading.Thread(target=process_video_stream, args=(video_source,)).start()
        return jsonify({'status': 'started', 'message': 'Tracking started successfully'})
    
    return jsonify({'status': 'already_running', 'message': 'Tracking is already active'})

@app.route('/api/stop-tracking', methods=['POST'])
def stop_tracking():
    global is_processing
    is_processing = False
    return jsonify({'status': 'stopped', 'message': 'Tracking stopped successfully'})

@app.route('/api/reset-data', methods=['POST'])
def reset_data():
    global tracking_data
    tracking_data = {
        'objects': [],
        'counts': {},
        'paths': {}
    }
    return jsonify({'status': 'reset', 'message': 'Tracking data reset successfully'})

def process_video_stream(video_source):
    """Simplified video stream processing for testing"""
    global is_processing, current_frame, tracking_data
    
    # Simulate processing with dummy data
    frame_count = 0
    
    while is_processing:
        # Create dummy tracking data
        dummy_objects = [
            {
                'id': 1,
                'class': 'person',
                'confidence': 0.85,
                'bbox': [100, 100, 200, 300],
                'center': [150, 200]
            }
        ]
        
        tracking_data['objects'] = dummy_objects
        tracking_data['counts'] = {'person': 1}
        tracking_data['paths'] = {'1': [(150, 200)]}
        
        # Create a dummy frame (simple colored rectangle)
        import numpy as np
        dummy_frame = np.zeros((480, 640, 3), dtype=np.uint8)
        dummy_frame[:] = (50, 50, 50)  # Dark gray background
        
        # Convert frame to base64 for web transmission
        _, buffer = cv2.imencode('.jpg', dummy_frame)
        frame_base64 = base64.b64encode(buffer).decode('utf-8')
        
        # Emit frame and tracking data
        socketio.emit('frame_update', {
            'frame': frame_base64,
            'tracking_data': tracking_data,
            'timestamp': datetime.now().isoformat()
        })
        
        frame_count += 1
        time.sleep(0.1)  # 10 FPS for testing
    
    is_processing = False

@socketio.on('connect')
def handle_connect():
    print('Client connected')

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    print("🚀 Starting simplified Python server...")
    print("📍 Server will be available at: http://localhost:5001")
    socketio.run(app, host='0.0.0.0', port=5001, debug=True)
