import os

class Config:
    """Configuration class for MOT system"""
    
    # YOLOv8 Configuration
    YOLO_MODEL = "yolov8n.pt"  # Use nano model for faster inference
    CONFIDENCE_THRESHOLD = 0.5
    IOU_THRESHOLD = 0.45
    
    # DeepSORT Configuration
    MAX_COSINE_DISTANCE = 0.2
    NN_BUDGET = 100
    MAX_AGE = 30
    N_INIT = 3
    
    # Tracking Configuration
    TRACKING_CLASSES = [
        'person', 'bicycle', 'car', 'motorcycle', 'airplane',
        'bus', 'train', 'truck', 'boat'
    ]
    
    # Visualization Configuration
    COLORS = [
        (255, 0, 0),    # Red
        (0, 255, 0),    # Green
        (0, 0, 255),    # Blue
        (255, 255, 0),  # Yellow
        (255, 0, 255),  # Magenta
        (0, 255, 255),  # Cyan
        (255, 128, 0),  # Orange
        (128, 0, 255),  # Purple
        (255, 192, 203), # Pink
        (0, 128, 0),    # Dark Green
    ]
    
    # Path Analysis Configuration
    MAX_PATH_LENGTH = 100
    PATH_SMOOTHING_FACTOR = 0.7
    
    # API Configuration
    MAX_FRAME_SIZE = (640, 480)
    FPS_TARGET = 30
