# IntelliInspect: Real-Time Predictive Quality Control

A full-stack AI-powered application that enables real-time quality control prediction using Kaggle Production Line sensor data. Built with Angular frontend, .NET backend, and Python ML service deployed in a Dockerized environment.

## 🏗️ System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Angular       │    │   ASP.NET Core  │    │   Python ML     │
│   Frontend      │◄──►│   Backend API   │◄──►│   Service       │
│   (Port 4200)   │    │   (Port 5000)   │    │   (Port 8000)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Features

- **Dataset Upload**: CSV file upload with synthetic timestamp augmentation
- **Date Range Configuration**: Time-based data splitting for training, testing, and simulation
- **Model Training**: XGBoost-based quality control prediction model
- **Real-Time Simulation**: Streaming predictions with 1-second granularity
- **Dockerized Deployment**: Complete containerized solution

## 🛠️ Technologies Used

- **Frontend**: Angular 18+, Bootstrap 5, Chart.js
- **Backend**: ASP.NET Core 8, C#, CsvHelper
- **ML Service**: Python 3.11, FastAPI, XGBoost, scikit-learn
- **Deployment**: Docker, Docker Compose

## 📋 Prerequisites

- Docker and Docker Compose
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd intelliinspect
```

### 2. Run with Docker Compose
```bash
docker-compose up --build
```

### 3. Access the Application
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:5000
- **ML Service**: http://localhost:8000
- **API Documentation**: http://localhost:5000/swagger

## 📁 Project Structure

```
intelliinspect/
├── frontend/                 # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── upload-dataset/
│   │   │   │   ├── date-ranges/
│   │   │   │   ├── model-training/
│   │   │   │   └── simulation/
│   │   │   ├── app.component.ts
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── package.json
│   ├── angular.json
│   ├── tsconfig.json
│   └── Dockerfile
├── backend/                  # ASP.NET Core API
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── IntelliInspect.API.csproj
│   ├── Program.cs
│   └── Dockerfile
├── ml-service/              # Python ML service
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🔧 Configuration

### Environment Variables

The application uses the following environment variables:

- `API_BASE_URL`: Backend API URL (default: http://localhost:5000)
- `ML_SERVICE_URL`: ML service URL (default: http://localhost:8000)
- `ASPNETCORE_ENVIRONMENT`: .NET environment (default: Development)

### Port Configuration

- **Frontend**: 4200
- **Backend**: 5000
- **ML Service**: 8000

## 📊 API Endpoints

### Backend API (ASP.NET Core)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/IntelliInspect/upload-dataset` | POST | Upload and process CSV dataset |
| `/api/IntelliInspect/dataset-metadata` | GET | Get dataset metadata |
| `/api/IntelliInspect/validate-date-ranges` | POST | Validate date range configuration |
| `/api/IntelliInspect/train-model` | POST | Train ML model |
| `/api/IntelliInspect/start-simulation` | POST | Start prediction simulation |
| `/api/IntelliInspect/simulation-status` | GET | Get simulation status |

### ML Service (FastAPI)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/train-model` | POST | Train the ML model |
| `/start-simulation` | POST | Start simulation |
| `/simulation-status` | GET | Get simulation status |
| `/health` | GET | Service health check |

## 🔄 Workflow

1. **Upload Dataset**: Upload Kaggle CSV dataset with synthetic timestamp augmentation
2. **Configure Date Ranges**: Set training, testing, and simulation periods
3. **Train Model**: Train XGBoost model on training data and evaluate on test data
4. **Run Simulation**: Execute real-time predictions on simulation data

## 🧪 Testing

### Manual Testing
1. Start the application using Docker Compose
2. Navigate to http://localhost:4200
3. Follow the 4-step workflow
4. Verify each step completes successfully

### API Testing
Use the Swagger UI at http://localhost:5000/swagger to test individual API endpoints.

## 🐛 Troubleshooting

### Common Issues

1. **Port Conflicts**: Ensure ports 4200, 5000, and 8000 are available
2. **Docker Issues**: Restart Docker service if containers fail to start
3. **Build Failures**: Clear Docker cache with `docker system prune -a`

### Logs
```bash
# View all container logs
docker-compose logs

# View specific service logs
docker-compose logs frontend
docker-compose logs backend
docker-compose logs ml-service
```

## 🔒 Security Considerations

- CORS is enabled for development
- Input validation on all API endpoints
- File upload restrictions (CSV only)
- No authentication in current version (development)

## 📈 Performance

- **Dataset Processing**: Handles large CSV files efficiently
- **Model Training**: Optimized XGBoost implementation
- **Real-time Simulation**: 1-second granularity with streaming updates
- **Memory Management**: Efficient data handling and cleanup

## 🚧 Development

### Local Development Setup

1. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```

2. **Backend**:
   ```bash
   cd backend
   dotnet restore
   dotnet run
   ```

3. **ML Service**:
   ```bash
   cd ml-service
   pip install -r requirements.txt
   python main.py
   ```

### Adding New Features

1. Create new components in `frontend/src/app/components/`
2. Add new API endpoints in `backend/Controllers/`
3. Extend ML functionality in `ml-service/main.py`
4. Update routing and navigation as needed

## 📝 License

This project is created for the IntelliInspect Hackathon.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review logs using Docker Compose
3. Create an issue in the repository

---

**Note**: This is a hackathon project demonstrating full-stack AI application development. For production use, additional security, testing, and monitoring features should be implemented.
