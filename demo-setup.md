# IntelliInspect Demo Setup Guide

## 🚀 Quick Demo Setup

Since we're experiencing network connectivity issues, here's how to get the application running once your connection is stable:

### Option 1: Docker Compose (Recommended)

1. **Install Docker Desktop for Mac**:
   - Download from: https://www.docker.com/products/docker-desktop/
   - Install and start Docker Desktop
   - Ensure Docker is running (you should see the Docker icon in your menu bar)

2. **Run the Application**:
   ```bash
   cd /Users/sirivalli/Documents/abb
   docker-compose up --build
   ```

3. **Access the Application**:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:5000
   - ML Service: http://localhost:8000

### Option 2: Local Development (Alternative)

If Docker doesn't work, you can run each service locally:

#### Frontend (Angular)
```bash
cd frontend
npm install
npm start
```

#### Backend (.NET Core)
```bash
cd backend
dotnet restore
dotnet run
```

#### ML Service (Python)
```bash
cd ml-service
pip install -r requirements.txt
python main.py
```

## 📱 What You'll See

The application has 4 main screens:

1. **Upload Dataset**: Drag & drop CSV files, view metadata
2. **Date Ranges**: Configure training/testing/simulation periods  
3. **Model Training**: Train ML model, view performance metrics
4. **Simulation**: Real-time prediction streaming

## 🔧 Current Status

✅ **Completed**:
- Full-stack application structure
- Angular frontend with all components
- ASP.NET Core backend API
- Python ML service with FastAPI
- Docker configuration files
- Complete documentation

⏳ **Pending**:
- Network connectivity for dependency installation
- Docker Desktop installation
- Application execution

## 🎯 Next Steps

1. Wait for stable network connection
2. Install Docker Desktop for Mac
3. Run `docker-compose up --build`
4. Navigate to http://localhost:4200
5. Follow the 4-step workflow

## 📊 Application Features

- **Real-time Quality Control**: Predicts pass/fail based on sensor data
- **Time-based Data Splitting**: Configurable training/testing periods
- **ML Model Training**: XGBoost-based classification
- **Streaming Simulation**: 1-second granularity predictions
- **Modern UI**: Bootstrap 5 + Angular 18+

## 🆘 Troubleshooting

- **Port Conflicts**: Ensure ports 4200, 5000, 8000 are free
- **Docker Issues**: Restart Docker Desktop if containers fail
- **Network Issues**: Wait for stable connection before installing dependencies

---

**The application is fully built and ready to run!** 🎉
Just need stable network connectivity to install dependencies and Docker to orchestrate the services.
