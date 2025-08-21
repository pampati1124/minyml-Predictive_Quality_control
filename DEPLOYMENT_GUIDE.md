# 🚀 IntelliInspect Deployment Guide

## 📋 Overview

IntelliInspect is a full-stack intelligent inspection system with:
- **Frontend**: Modern HTML/CSS/JavaScript with Bootstrap UI
- **Backend**: ASP.NET Core 8 API with C# services
- **ML Service**: Python FastAPI with XGBoost/LightGBM
- **Deployment**: Docker containers with nginx reverse proxy

## 🎯 Quick Start

### Option 1: Automated Deployment (Recommended)

```bash
# Run the automated deployment script
./deploy.sh
```

### Option 2: Manual Deployment

```bash
# Build and start all services
docker compose -f docker-compose.prod.yml up --build -d

# Check service status
docker compose -f docker-compose.prod.yml ps
```

## 🌐 Access URLs

After successful deployment:

- **Frontend Application**: http://localhost
- **Backend API**: http://localhost:5000
- **ML Service**: http://localhost:8000

## 📁 Project Structure

```
intelliinspect/
├── frontend/                 # Frontend application
│   ├── src/
│   │   ├── index.html       # Main HTML file
│   │   └── app.js           # JavaScript functionality
│   ├── Dockerfile           # Frontend container
│   └── nginx.conf           # Nginx configuration
├── backend/                  # .NET Core API
│   ├── Controllers/         # API controllers
│   ├── Services/            # Business logic services
│   ├── Models/              # Data models
│   └── Dockerfile           # Backend container
├── ml-service/              # Python ML service
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── Dockerfile           # ML service container
├── docker-compose.yml       # Development environment
├── docker-compose.prod.yml  # Production environment
├── deploy.sh                # Automated deployment script
└── README.md                # Project documentation
```

## 🔧 Configuration

### Environment Variables

#### Frontend
- `API_BASE_URL`: Base URL for API calls (default: http://localhost)

#### Backend
- `ML_SERVICE_URL`: URL for ML service (default: http://ml-service:8000)
- `ASPNETCORE_ENVIRONMENT`: Environment setting (Production/Development)
- `ASPNETCORE_URLS`: URLs to listen on (default: http://+:5000)

#### ML Service
- `PYTHONPATH`: Python path (default: /app)
- `ENVIRONMENT`: Environment setting (production/development)

### Port Configuration

- **Frontend**: 80 (HTTP)
- **Backend**: 5000
- **ML Service**: 8000

## 🚀 Deployment Steps

### 1. Prerequisites

- Docker Desktop installed and running
- Ports 80, 5000, and 8000 available
- Git (for cloning the repository)

### 2. Clone and Setup

```bash
git clone <repository-url>
cd intelliinspect
```

### 3. Deploy

```bash
# Make deployment script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

### 4. Verify Deployment

```bash
# Check service status
docker compose -f docker-compose.prod.yml ps

# Test API endpoints
curl http://localhost:5000/api/health
curl http://localhost:8000/health
```

## 🔍 Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Check what's using the port
lsof -i :80
lsof -i :5000
lsof -i :8000

# Stop conflicting services
sudo kill -9 <PID>
```

#### Docker Issues
```bash
# Restart Docker Desktop
# Check Docker status
docker info

# Clean up containers
docker compose down --remove-orphans
docker system prune -f
```

#### Service Not Starting
```bash
# Check logs
docker compose -f docker-compose.prod.yml logs frontend
docker compose -f docker-compose.prod.yml logs backend
docker compose -f docker-compose.prod.yml logs ml-service

# Restart specific service
docker compose -f docker-compose.prod.yml restart backend
```

### Health Checks

#### Backend Health
```bash
curl http://localhost:5000/api/health
# Expected: "IntelliInspect API is running"
```

#### ML Service Health
```bash
curl http://localhost:8000/health
# Expected: {"status":"healthy","timestamp":"..."}
```

#### Frontend Health
```bash
curl http://localhost
# Expected: HTML content of the application
```

## 📊 Monitoring

### Service Status
```bash
# Real-time status
docker compose -f docker-compose.prod.yml ps

# Resource usage
docker stats
```

### Logs
```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker compose -f docker-compose.prod.yml logs -f backend
```

## 🔄 Updates and Maintenance

### Update Application
```bash
# Pull latest changes
git pull

# Rebuild and restart
docker compose -f docker-compose.prod.yml up --build -d
```

### Backup and Restore
```bash
# Backup data
docker compose -f docker-compose.prod.yml exec ml-service tar -czf /tmp/ml-backup.tar.gz /app/data

# Restore data
docker compose -f docker-compose.prod.yml exec ml-service tar -xzf /tmp/ml-backup.tar.gz -C /
```

## 🚀 Production Considerations

### Security
- Use HTTPS in production
- Implement proper authentication
- Secure API endpoints
- Regular security updates

### Performance
- Monitor resource usage
- Scale services as needed
- Implement caching strategies
- Use load balancers for high availability

### Monitoring
- Set up logging aggregation
- Implement health checks
- Monitor API response times
- Set up alerting for failures

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review service logs
3. Verify configuration
4. Check Docker and system resources

## 🎉 Success!

Once deployed, you can:
1. **Upload CSV datasets** for analysis
2. **Train machine learning models** on your data
3. **Run real-time simulations** for predictions
4. **Monitor model performance** and accuracy

Your IntelliInspect application is now ready for intelligent data inspection! 🚀
