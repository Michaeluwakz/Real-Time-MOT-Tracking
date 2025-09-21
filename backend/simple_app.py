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

from simple_mot_system import SimpleMOTSystem

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Initialize Simple MOT System
mot_system = SimpleMOTSystem()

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
        'system': 'Simple MOT System'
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

@app.route('/api/tracking-data', methods=['GET'])
def get_tracking_data():
    return jsonify(tracking_data)

@app.route('/api/reset-data', methods=['POST'])
def reset_data():
    global tracking_data
    tracking_data = {
        'objects': [],
        'counts': {},
        'paths': {}
    }
    mot_system.reset_tracking()
    return jsonify({'status': 'reset', 'message': 'Tracking data reset successfully'})

def process_video_stream(video_source):
    """Process video stream and emit tracking data"""
    global is_processing, current_frame, tracking_data
    
    cap = cv2.VideoCapture(video_source)
    
    if not cap.isOpened():
        socketio.emit('error', {'message': 'Failed to open video source'})
        is_processing = False
        return
    
    print(f"Starting video processing from source {video_source}")
    frame_count = 0
    
    while is_processing and cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Process frame every few frames to reduce computation
        if frame_count % 3 == 0:
            # Run MOT system
            detections, tracks = mot_system.process_frame(frame)
            
            # Update tracking data
            tracking_data['objects'] = tracks
            tracking_data['counts'] = mot_system.get_object_counts()
            tracking_data['paths'] = mot_system.get_object_paths()
            
            # Draw tracking results on frame
            annotated_frame = mot_system.draw_tracks(frame, tracks)
            
            # Convert frame to base64 for web transmission
            _, buffer = cv2.imencode('.jpg', annotated_frame)
            frame_base64 = base64.b64encode(buffer).decode('utf-8')
            
            # Emit frame and tracking data
            socketio.emit('frame_update', {
                'frame': frame_base64,
                'tracking_data': tracking_data,
                'timestamp': datetime.now().isoformat()
            })
        
        frame_count += 1
        time.sleep(0.03)  # ~30 FPS
    
    cap.release()
    is_processing = False
    print("Video processing stopped")

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connected', {'message': 'Connected to Simple MOT system'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    print("🚀 Starting Simple MOT System on port 5001")
    socketio.run(app, host='0.0.0.0', port=5001, debug=True)
