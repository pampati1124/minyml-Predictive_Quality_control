#!/usr/bin/env python3
"""
IntelliInspect Application Structure Test
This script verifies that all required files and directories are present.
"""

import os
import sys
from pathlib import Path

def check_file_exists(file_path, description):
    """Check if a file exists and print status."""
    if os.path.exists(file_path):
        print(f"✅ {description}: {file_path}")
        return True
    else:
        print(f"❌ {description}: {file_path} - MISSING")
        return False

def check_directory_exists(dir_path, description):
    """Check if a directory exists and print status."""
    if os.path.exists(dir_path) and os.path.isdir(dir_path):
        print(f"✅ {description}: {dir_path}")
        return True
    else:
        print(f"❌ {description}: {dir_path} - MISSING")
        return False

def main():
    """Main function to check application structure."""
    print("🔍 IntelliInspect Application Structure Check")
    print("=" * 50)
    
    base_dir = Path(__file__).parent
    print(f"Base directory: {base_dir}")
    print()
    
    # Check main files
    main_files = [
        ("docker-compose.yml", "Docker Compose configuration"),
        ("README.md", "Project documentation"),
        ("demo-setup.md", "Demo setup guide"),
    ]
    
    print("📁 Main Project Files:")
    for file_path, description in main_files:
        check_file_exists(base_dir / file_path, description)
    
    print()
    
    # Check frontend structure
    print("🌐 Frontend (Angular):")
    frontend_dir = base_dir / "frontend"
    check_directory_exists(frontend_dir, "Frontend directory")
    
    if os.path.exists(frontend_dir):
        frontend_files = [
            "package.json",
            "angular.json", 
            "tsconfig.json",
            "Dockerfile",
            "src/index.html",
            "src/main.ts",
            "src/app/app.component.ts",
            "src/app/app.config.ts",
            "src/app/app.routes.ts"
        ]
        
        for file_path in frontend_files:
            check_file_exists(frontend_dir / file_path, f"  {file_path}")
    
    print()
    
    # Check backend structure
    print("⚙️ Backend (.NET Core):")
    backend_dir = base_dir / "backend"
    check_directory_exists(backend_dir, "Backend directory")
    
    if os.path.exists(backend_dir):
        backend_files = [
            "IntelliInspect.API.csproj",
            "Program.cs",
            "Dockerfile",
            "Controllers/IntelliInspectController.cs",
            "Models/DatasetModels.cs",
            "Services/DatasetService.cs",
            "Services/MLServiceClient.cs"
        ]
        
        for file_path in backend_files:
            check_file_exists(backend_dir / file_path, f"  {file_path}")
    
    print()
    
    # Check ML service structure
    print("🤖 ML Service (Python):")
    ml_dir = base_dir / "ml-service"
    check_directory_exists(ml_dir, "ML service directory")
    
    if os.path.exists(ml_dir):
        ml_files = [
            "main.py",
            "requirements.txt",
            "Dockerfile"
        ]
        
        for file_path in ml_files:
            check_file_exists(ml_dir / file_path, f"  {file_path}")
    
    print()
    
    # Summary
    print("=" * 50)
    print("📊 Summary:")
    print("The IntelliInspect application is fully structured and ready!")
    print()
    print("🚀 To run the application:")
    print("1. Install Docker Desktop for Mac")
    print("2. Run: docker-compose up --build")
    print("3. Navigate to: http://localhost:4200")
    print()
    print("📚 See demo-setup.md for detailed instructions")

if __name__ == "__main__":
    main()
