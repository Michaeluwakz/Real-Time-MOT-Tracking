# Deployment Guide

This guide covers deploying the Real-Time Multi-Object Tracking (MOT) System in various environments.

## 🚀 Quick Start

### Local Development
```bash
# Clone and setup
git clone <repository-url>
cd "Real Time Multi AI"

# Start all services
./start_system.sh
```

### Manual Start (Alternative)
```bash
# Terminal 1 - Python Backend
cd backend
python run_python_server.py

# Terminal 2 - Node.js API
cd backend
node run_node_server.js

# Terminal 3 - React Frontend
cd frontend
npm start
```

## 🐳 Docker Deployment

### Docker Compose Setup
```yaml
version: '3.8'
services:
  python-backend:
    build: ./backend
    ports:
      - "5000:5000"
    volumes:
      - ./backend:/app
    environment:
      - FLASK_ENV=production
    depends_on:
      - redis

  node-backend:
    build: ./backend
    ports:
      - "4000:4000"
    volumes:
      - ./backend:/app
    environment:
      - NODE_ENV=production
      - PYTHON_API_URL=http://python-backend:5000
    depends_on:
      - python-backend

  react-frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_SERVER_URL=http://localhost:4000
    depends_on:
      - node-backend

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - react-frontend
      - node-backend
      - python-backend
```

### Dockerfiles

#### Backend Dockerfile
```dockerfile
FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    libgcc-s1 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_16.x | bash - \
    && apt-get install -y nodejs

# Install Node.js dependencies
COPY package*.json ./
RUN npm install

# Copy application code
COPY . .

# Expose ports
EXPOSE 4000 5000

# Start both services
CMD ["sh", "-c", "python app.py & node server.js & wait"]
```

#### Frontend Dockerfile
```dockerfile
FROM node:16-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
```

## ☁️ Cloud Deployment

### AWS Deployment

#### EC2 Instance Setup
```bash
# Launch EC2 instance (Ubuntu 20.04 LTS)
# Instance type: t3.medium or larger (for GPU support)

# Install dependencies
sudo apt update
sudo apt install -y python3 python3-pip nodejs npm nginx

# Install CUDA (for GPU acceleration)
wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2004/x86_64/cuda-ubuntu2004.pin
sudo mv cuda-ubuntu2004.pin /etc/apt/preferences.d/cuda-repository-pin-600
sudo apt-key adv --fetch-keys https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2004/x86_64/3bf863cc.pub
sudo add-apt-repository "deb https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2004/x86_64/ /"
sudo apt update
sudo apt install -y cuda

# Deploy application
git clone <repository-url>
cd "Real Time Multi AI"
./start_system.sh
```

#### AWS ECS Deployment
```json
{
  "family": "mot-system",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "2048",
  "memory": "4096",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "python-backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/mot-python:latest",
      "portMappings": [
        {
          "containerPort": 5000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "FLASK_ENV", "value": "production"}
      ]
    },
    {
      "name": "node-backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/mot-node:latest",
      "portMappings": [
        {
          "containerPort": 4000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "NODE_ENV", "value": "production"},
        {"name": "PYTHON_API_URL", "value": "http://localhost:5000"}
      ]
    },
    {
      "name": "react-frontend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/mot-react:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "REACT_APP_SERVER_URL", "value": "http://localhost:4000"}
      ]
    }
  ]
}
```

### Google Cloud Platform

#### Cloud Run Deployment
```bash
# Build and push images
gcloud builds submit --tag gcr.io/PROJECT-ID/mot-python backend/
gcloud builds submit --tag gcr.io/PROJECT-ID/mot-node backend/
gcloud builds submit --tag gcr.io/PROJECT-ID/mot-react frontend/

# Deploy to Cloud Run
gcloud run deploy mot-python --image gcr.io/PROJECT-ID/mot-python --platform managed
gcloud run deploy mot-node --image gcr.io/PROJECT-ID/mot-node --platform managed
gcloud run deploy mot-react --image gcr.io/PROJECT-ID/mot-react --platform managed
```

### Azure Deployment

#### Container Instances
```bash
# Create resource group
az group create --name mot-system --location eastus

# Deploy containers
az container create \
  --resource-group mot-system \
  --name mot-system \
  --image your-registry.azurecr.io/mot-system:latest \
  --dns-name-label mot-system \
  --ports 3000 4000 5000 \
  --environment-variables \
    FLASK_ENV=production \
    NODE_ENV=production
```

## 🔧 Production Configuration

### Environment Variables

#### Python Backend (.env)
```env
FLASK_ENV=production
FLASK_DEBUG=False
SECRET_KEY=your-secret-key
YOLO_MODEL_PATH=/app/models/yolov8n.pt
MAX_UPLOAD_SIZE=100MB
LOG_LEVEL=INFO
```

#### Node.js Backend (.env)
```env
NODE_ENV=production
PORT=4000
PYTHON_API_URL=http://python-backend:5000
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret
REDIS_URL=redis://redis:6379
```

#### React Frontend (.env)
```env
REACT_APP_SERVER_URL=https://your-api-domain.com
REACT_APP_WEBSOCKET_URL=wss://your-api-domain.com
REACT_APP_ENV=production
GENERATE_SOURCEMAP=false
```

### Nginx Configuration
```nginx
events {
    worker_connections 1024;
}

http {
    upstream python_backend {
        server python-backend:5000;
    }
    
    upstream node_backend {
        server node-backend:4000;
    }
    
    upstream react_frontend {
        server react-frontend:3000;
    }
    
    server {
        listen 80;
        server_name your-domain.com;
        
        # Redirect HTTP to HTTPS
        return 301 https://$server_name$request_uri;
    }
    
    server {
        listen 443 ssl http2;
        server_name your-domain.com;
        
        ssl_certificate /etc/ssl/certs/your-cert.pem;
        ssl_certificate_key /etc/ssl/private/your-key.pem;
        
        # Frontend
        location / {
            proxy_pass http://react_frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # Node.js API
        location /api/ {
            proxy_pass http://node_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # Python API
        location /python-api/ {
            proxy_pass http://python_backend/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # WebSocket support
        location /socket.io/ {
            proxy_pass http://node_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

## 📊 Monitoring & Logging

### Health Checks
```bash
# Check system health
curl http://localhost:4000/api/health
curl http://localhost:5000/api/health

# Check service status
systemctl status mot-python
systemctl status mot-node
systemctl status mot-react
```

### Log Management
```bash
# View logs
journalctl -u mot-python -f
journalctl -u mot-node -f
journalctl -u mot-react -f

# Log rotation
logrotate /etc/logrotate.d/mot-system
```

### Performance Monitoring
```bash
# Monitor system resources
htop
nvidia-smi  # For GPU monitoring
iotop
netstat -tulpn
```

## 🔒 Security Considerations

### SSL/TLS Configuration
```bash
# Generate SSL certificate
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes

# Configure firewall
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### Authentication & Authorization
- Implement JWT-based authentication
- Use environment variables for secrets
- Enable HTTPS in production
- Implement rate limiting
- Use CORS properly

### Data Protection
- Encrypt sensitive data
- Use secure file uploads
- Implement input validation
- Regular security updates

## 🚀 Scaling Considerations

### Horizontal Scaling
- Use load balancers
- Implement session management
- Use Redis for shared state
- Database clustering

### Vertical Scaling
- Increase CPU/RAM resources
- Use GPU acceleration
- Optimize model inference
- Implement caching

### Performance Optimization
- Use CDN for static assets
- Implement image compression
- Optimize WebSocket connections
- Use connection pooling

## 📝 Maintenance

### Regular Tasks
- Update dependencies
- Monitor system resources
- Backup configuration
- Review logs
- Security patches

### Troubleshooting
- Check service status
- Review error logs
- Monitor network connectivity
- Verify file permissions
- Test API endpoints

---

For more detailed deployment instructions, refer to the specific cloud provider documentation or contact the development team.
