import cv2
import numpy as np
from ultralytics import YOLO
from collections import defaultdict, deque
from scipy.optimize import linear_sum_assignment
from scipy.spatial.distance import cosine
import torch
from config import Config

class DeepSORT:
    """DeepSORT implementation for multi-object tracking"""
    
    def __init__(self, max_cosine_distance=0.2, nn_budget=100, max_age=30, n_init=3):
        self.max_cosine_distance = max_cosine_distance
        self.nn_budget = nn_budget
        self.max_age = max_age
        self.n_init = n_init
        
        self.tracks = []
        self.track_id_counter = 0
        self.frame_count = 0
        
    def extract_features(self, image, bbox):
        """Extract features from bounding box region"""
        x1, y1, x2, y2 = map(int, bbox)
        roi = image[y1:y2, x1:x2]
        
        if roi.size == 0:
            return np.zeros(128)
        
        # Simple color histogram as feature (in real implementation, use deep features)
        roi_resized = cv2.resize(roi, (64, 64))
        hist_b = cv2.calcHist([roi_resized], [0], None, [32], [0, 256])
        hist_g = cv2.calcHist([roi_resized], [1], None, [32], [0, 256])
        hist_r = cv2.calcHist([roi_resized], [2], None, [32], [0, 256])
        
        features = np.concatenate([hist_b.flatten(), hist_g.flatten(), hist_r.flatten()])
        features = features / (np.linalg.norm(features) + 1e-6)
        
        return features[:128]  # Truncate to 128 dimensions
    
    def cosine_distance(self, a, b):
        """Calculate cosine distance between feature vectors"""
        return 1 - np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-6)
    
    def update(self, detections):
        """Update tracks with new detections"""
        self.frame_count += 1
        
        # Update existing tracks
        for track in self.tracks:
            track.predict()
        
        # Associate detections with tracks
        matches, unmatched_tracks, unmatched_detections = self.associate_detections_to_tracks(detections)
        
        # Update matched tracks
        for track_idx, detection_idx in matches:
            track = self.tracks[track_idx]
            detection = detections[detection_idx]
            track.update(detection)
            track.mark_tentative()
        
        # Create new tracks for unmatched detections
        for detection_idx in unmatched_detections:
            detection = detections[detection_idx]
            new_track = Track(self.track_id_counter, detection, self.max_age, self.n_init)
            self.track_id_counter += 1
            self.tracks.append(new_track)
        
        # Mark unmatched tracks as tentative
        for track_idx in unmatched_tracks:
            track = self.tracks[track_idx]
            track.mark_tentative()
        
        # Remove old tracks
        self.tracks = [t for t in self.tracks if not t.is_deleted()]
        
        return [t for t in self.tracks if t.is_confirmed()]
    
    def associate_detections_to_tracks(self, detections):
        """Associate detections with tracks using Hungarian algorithm"""
        if len(self.tracks) == 0 or len(detections) == 0:
            return [], [], list(range(len(detections)))
        
        # Calculate cost matrix
        cost_matrix = np.zeros((len(self.tracks), len(detections)))
        
        for i, track in enumerate(self.tracks):
            for j, detection in enumerate(detections):
                cost_matrix[i, j] = self.cosine_distance(track.features[-1], detection['features'])
        
        # Apply distance threshold
        cost_matrix[cost_matrix > self.max_cosine_distance] = 1e6
        
        # Hungarian algorithm
        track_indices, detection_indices = linear_sum_assignment(cost_matrix)
        
        # Filter out high-cost matches
        matches = []
        unmatched_tracks = []
        unmatched_detections = []
        
        for track_idx, detection_idx in zip(track_indices, detection_indices):
            if cost_matrix[track_idx, detection_idx] < self.max_cosine_distance:
                matches.append((track_idx, detection_idx))
            else:
                unmatched_tracks.append(track_idx)
                unmatched_detections.append(detection_idx)
        
        # Find unmatched tracks and detections
        matched_track_indices = [m[0] for m in matches]
        matched_detection_indices = [m[1] for m in matches]
        
        for i in range(len(self.tracks)):
            if i not in matched_track_indices:
                unmatched_tracks.append(i)
        
        for i in range(len(detections)):
            if i not in matched_detection_indices:
                unmatched_detections.append(i)
        
        return matches, unmatched_tracks, unmatched_detections

class Track:
    """Individual track object"""
    
    def __init__(self, track_id, detection, max_age, n_init):
        self.track_id = track_id
        self.max_age = max_age
        self.n_init = n_init
        
        # Track state
        self.age = 0
        self.hits = 0
        self.time_since_update = 0
        self.state = 'Tentative'
        
        # Track data
        self.bbox = detection['bbox']
        self.confidence = detection['confidence']
        self.class_id = detection['class_id']
        self.features = deque(maxlen=30)  # Store last 30 feature vectors
        self.features.append(detection['features'])
        
        # Path history
        self.path = deque(maxlen=Config.MAX_PATH_LENGTH)
        center = self.get_center()
        self.path.append(center)
        
        # Kalman filter state (simplified)
        self.velocity = np.array([0.0, 0.0])
        
    def get_center(self):
        """Get center point of bounding box"""
        x1, y1, x2, y2 = self.bbox
        return ((x1 + x2) / 2, (y1 + y2) / 2)
    
    def predict(self):
        """Predict next state"""
        self.age += 1
        self.time_since_update += 1
        
        # Simple velocity-based prediction
        if len(self.path) >= 2:
            prev_center = self.path[-2]
            curr_center = self.path[-1]
            self.velocity = np.array(curr_center) - np.array(prev_center)
            
            # Predict next position
            next_center = np.array(curr_center) + self.velocity
            self.path.append(tuple(next_center))
    
    def update(self, detection):
        """Update track with new detection"""
        self.bbox = detection['bbox']
        self.confidence = detection['confidence']
        self.features.append(detection['features'])
        self.time_since_update = 0
        
        # Update path
        center = self.get_center()
        self.path.append(center)
        
        self.hits += 1
        if self.hits >= self.n_init:
            self.state = 'Confirmed'
    
    def mark_tentative(self):
        """Mark track as tentative"""
        if self.time_since_update > self.max_age:
            self.state = 'Deleted'
    
    def is_confirmed(self):
        """Check if track is confirmed"""
        return self.state == 'Confirmed'
    
    def is_deleted(self):
        """Check if track is deleted"""
        return self.state == 'Deleted'
    
    def get_smoothed_path(self):
        """Get smoothed path for visualization"""
        if len(self.path) < 3:
            return list(self.path)
        
        smoothed_path = []
        alpha = Config.PATH_SMOOTHING_FACTOR
        
        for i in range(len(self.path)):
            if i == 0:
                smoothed_path.append(self.path[i])
            else:
                prev_smooth = smoothed_path[-1]
                curr_point = self.path[i]
                smooth_point = (
                    alpha * curr_point[0] + (1 - alpha) * prev_smooth[0],
                    alpha * curr_point[1] + (1 - alpha) * prev_smooth[1]
                )
                smoothed_path.append(smooth_point)
        
        return smoothed_path

class MOTSystem:
    """Main Multi-Object Tracking System"""
    
    def __init__(self):
        self.config = Config()
        
        # Initialize YOLOv8 model
        print("Loading YOLOv8 model...")
        self.model = YOLO(self.config.YOLO_MODEL)
        
        # Initialize DeepSORT tracker
        self.tracker = DeepSORT(
            max_cosine_distance=self.config.MAX_COSINE_DISTANCE,
            nn_budget=self.config.NN_BUDGET,
            max_age=self.config.MAX_AGE,
            n_init=self.config.N_INIT
        )
        
        # Object counting
        self.object_counts = defaultdict(int)
        self.total_objects = 0
        
        # Path analysis
        self.object_paths = defaultdict(list)
        
        print("MOT System initialized successfully!")
    
    def process_frame(self, frame):
        """Process a single frame and return detections and tracks"""
        # Run YOLOv8 detection
        results = self.model(frame, conf=self.config.CONFIDENCE_THRESHOLD, iou=self.config.IOU_THRESHOLD)
        
        detections = []
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    # Get bounding box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    confidence = float(box.conf[0])
                    class_id = int(box.cls[0])
                    class_name = self.model.names[class_id]
                    
                    # Filter by tracking classes
                    if class_name in self.config.TRACKING_CLASSES:
                        # Extract features for tracking
                        features = self.tracker.extract_features(frame, (x1, y1, x2, y2))
                        
                        detection = {
                            'bbox': (x1, y1, x2, y2),
                            'confidence': confidence,
                            'class_id': class_id,
                            'class_name': class_name,
                            'features': features
                        }
                        detections.append(detection)
        
        # Update tracker with detections
        tracks = self.tracker.update(detections)
        
        # Update object counts and paths
        self.update_object_counts(tracks)
        self.update_object_paths(tracks)
        
        return detections, tracks
    
    def update_object_counts(self, tracks):
        """Update object counting statistics"""
        current_counts = defaultdict(int)
        
        for track in tracks:
            class_name = self.model.names[track.class_id]
            current_counts[class_name] += 1
        
        # Update total counts
        for class_name, count in current_counts.items():
            if count > self.object_counts[class_name]:
                self.object_counts[class_name] = count
                self.total_objects += (count - self.object_counts[class_name])
    
    def update_object_paths(self, tracks):
        """Update object path tracking"""
        for track in tracks:
            track_id = track.track_id
            class_name = self.model.names[track.class_id]
            
            # Store path with metadata
            path_data = {
                'track_id': track_id,
                'class_name': class_name,
                'path': track.get_smoothed_path(),
                'bbox': track.bbox,
                'confidence': track.confidence,
                'timestamp': track.age
            }
            
            self.object_paths[track_id] = path_data
    
    def draw_tracks(self, frame, tracks):
        """Draw tracking results on frame"""
        annotated_frame = frame.copy()
        
        for i, track in enumerate(tracks):
            # Get bounding box
            x1, y1, x2, y2 = map(int, track.bbox)
            
            # Get color for track
            color = self.config.COLORS[track.track_id % len(self.config.COLORS)]
            
            # Draw bounding box
            cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), color, 2)
            
            # Draw track ID and class
            label = f"ID:{track.track_id} {self.model.names[track.class_id]}"
            label_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)[0]
            
            # Draw label background
            cv2.rectangle(annotated_frame, (x1, y1 - label_size[1] - 10), 
                         (x1 + label_size[0], y1), color, -1)
            
            # Draw label text
            cv2.putText(annotated_frame, label, (x1, y1 - 5), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Draw path
            if len(track.path) > 1:
                path_points = np.array(track.path, dtype=np.int32)
                cv2.polylines(annotated_frame, [path_points], False, color, 2)
                
                # Draw path points
                for point in track.path:
                    cv2.circle(annotated_frame, tuple(map(int, point)), 3, color, -1)
        
        # Draw statistics
        self.draw_statistics(annotated_frame)
        
        return annotated_frame
    
    def draw_statistics(self, frame):
        """Draw tracking statistics on frame"""
        stats_text = [
            f"Total Objects: {self.total_objects}",
            f"Active Tracks: {len([t for t in self.tracker.tracks if t.is_confirmed()])}",
            f"Frame: {self.tracker.frame_count}"
        ]
        
        y_offset = 30
        for text in stats_text:
            cv2.putText(frame, text, (10, y_offset), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            y_offset += 25
    
    def get_object_counts(self):
        """Get current object counts"""
        return dict(self.object_counts)
    
    def get_object_paths(self):
        """Get current object paths"""
        return dict(self.object_paths)
    
    def reset_tracking(self):
        """Reset tracking system"""
        self.tracker = DeepSORT(
            max_cosine_distance=self.config.MAX_COSINE_DISTANCE,
            nn_budget=self.config.NN_BUDGET,
            max_age=self.config.MAX_AGE,
            n_init=self.config.N_INIT
        )
        self.object_counts.clear()
        self.total_objects = 0
        self.object_paths.clear()
