import cv2
import numpy as np
from collections import defaultdict, deque
import time
from datetime import datetime

class SimpleMOTSystem:
    """Simplified Multi-Object Tracking System for demo purposes"""
    
    def __init__(self):
        self.track_id_counter = 0
        self.tracks = {}
        self.frame_count = 0
        
        # Object counting
        self.object_counts = defaultdict(int)
        self.total_objects = 0
        
        # Path analysis
        self.object_paths = defaultdict(list)
        
        print("Simple MOT System initialized!")
    
    def detect_objects(self, frame):
        """Simple object detection using OpenCV's built-in methods"""
        # Convert to grayscale
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # Use background subtraction for motion detection
        if not hasattr(self, 'bg_subtractor'):
            self.bg_subtractor = cv2.createBackgroundSubtractorMOG2(detectShadows=True)
        
        fg_mask = self.bg_subtractor.apply(gray)
        
        # Find contours
        contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        detections = []
        for contour in contours:
            area = cv2.contourArea(contour)
            if area > 500:  # Filter small objects
                x, y, w, h = cv2.boundingRect(contour)
                confidence = min(1.0, area / 5000.0)  # Simple confidence based on area
                
                detection = {
                    'bbox': (x, y, x + w, y + h),
                    'confidence': confidence,
                    'class_id': 0,  # Default class
                    'class_name': 'object',
                    'features': np.random.rand(128)  # Random features for demo
                }
                detections.append(detection)
        
        return detections
    
    def update_tracks(self, detections):
        """Simple tracking using centroid distance"""
        current_centroids = []
        
        # Calculate centroids for new detections
        for detection in detections:
            x1, y1, x2, y2 = detection['bbox']
            centroid = ((x1 + x2) / 2, (y1 + y2) / 2)
            current_centroids.append(centroid)
        
        # Simple tracking logic
        for track_id, track in list(self.tracks.items()):
            if track['frames_since_update'] > 10:  # Remove old tracks
                del self.tracks[track_id]
                continue
            
            # Find closest detection
            if current_centroids:
                last_centroid = track['path'][-1] if track['path'] else (0, 0)
                distances = [np.sqrt((cx - last_centroid[0])**2 + (cy - last_centroid[1])**2) 
                           for cx, cy in current_centroids]
                min_distance_idx = np.argmin(distances)
                
                if distances[min_distance_idx] < 100:  # Update threshold
                    # Update track
                    track['bbox'] = detections[min_distance_idx]['bbox']
                    track['confidence'] = detections[min_distance_idx]['confidence']
                    track['path'].append(current_centroids[min_distance_idx])
                    track['frames_since_update'] = 0
                    
                    # Remove used detection
                    del detections[min_distance_idx]
                    del current_centroids[min_distance_idx]
                else:
                    track['frames_since_update'] += 1
            else:
                track['frames_since_update'] += 1
        
        # Create new tracks for remaining detections
        for detection in detections:
            x1, y1, x2, y2 = detection['bbox']
            centroid = ((x1 + x2) / 2, (y1 + y2) / 2)
            
            new_track = {
                'track_id': self.track_id_counter,
                'bbox': detection['bbox'],
                'confidence': detection['confidence'],
                'class_id': detection['class_id'],
                'class_name': detection['class_name'],
                'path': [centroid],
                'frames_since_update': 0,
                'created_at': time.time()
            }
            
            self.tracks[self.track_id_counter] = new_track
            self.track_id_counter += 1
    
    def process_frame(self, frame):
        """Process a single frame"""
        self.frame_count += 1
        
        # Detect objects
        detections = self.detect_objects(frame)
        
        # Update tracks
        self.update_tracks(detections)
        
        # Update statistics
        self.update_statistics()
        
        # Convert tracks to list format for compatibility
        tracks_list = []
        for track_id, track in self.tracks.items():
            tracks_list.append({
                'track_id': track_id,
                'bbox': track['bbox'],
                'confidence': track['confidence'],
                'class_id': track['class_id'],
                'class_name': track['class_name'],
                'path': track['path'],
                'timestamp': time.time() - track['created_at']
            })
        
        return detections, tracks_list
    
    def update_statistics(self):
        """Update object counting statistics"""
        current_count = len(self.tracks)
        self.total_objects = max(self.total_objects, current_count)
        
        # Update paths
        for track_id, track in self.tracks.items():
            self.object_paths[track_id] = {
                'track_id': track_id,
                'class_name': track['class_name'],
                'path': track['path'],
                'bbox': track['bbox'],
                'confidence': track['confidence'],
                'timestamp': time.time() - track['created_at']
            }
    
    def draw_tracks(self, frame, tracks):
        """Draw tracking results on frame"""
        annotated_frame = frame.copy()
        
        colors = [
            (255, 0, 0), (0, 255, 0), (0, 0, 255), (255, 255, 0),
            (255, 0, 255), (0, 255, 255), (255, 128, 0), (128, 0, 255)
        ]
        
        for track in tracks:
            x1, y1, x2, y2 = map(int, track['bbox'])
            track_id = track['track_id']
            color = colors[track_id % len(colors)]
            
            # Draw bounding box
            cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), color, 2)
            
            # Draw track ID
            label = f"ID:{track_id}"
            cv2.putText(annotated_frame, label, (x1, y1 - 10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
            
            # Draw path
            if len(track['path']) > 1:
                path_points = np.array(track['path'], dtype=np.int32)
                cv2.polylines(annotated_frame, [path_points], False, color, 2)
        
        # Draw statistics
        stats_text = [
            f"Total Objects: {self.total_objects}",
            f"Active Tracks: {len(tracks)}",
            f"Frame: {self.frame_count}"
        ]
        
        y_offset = 30
        for text in stats_text:
            cv2.putText(annotated_frame, text, (10, y_offset), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            y_offset += 25
        
        return annotated_frame
    
    def get_object_counts(self):
        """Get current object counts"""
        return {'objects': len(self.tracks)}
    
    def get_object_paths(self):
        """Get current object paths"""
        return dict(self.object_paths)
    
    def reset_tracking(self):
        """Reset tracking system"""
        self.track_id_counter = 0
        self.tracks = {}
        self.object_counts = defaultdict(int)
        self.total_objects = 0
        self.object_paths = defaultdict(list)
        self.frame_count = 0
        if hasattr(self, 'bg_subtractor'):
            delattr(self, 'bg_subtractor')
