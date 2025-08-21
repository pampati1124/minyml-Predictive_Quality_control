import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface AvailableDataset {
  fileName: string;
  filePath: string;
  fileSize: number;
  fileSizeMB: number;
  type: string;
}

interface DatasetMetadata {
  fileName: string;
  totalRecords: number;
  totalColumns: number;
  passRate: number;
  earliestTimestamp: string;
  latestTimestamp: string;
}

@Component({
  selector: 'app-upload-dataset',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="upload-container">
      <div class="upload-header">
        <h2>📁 Select Dataset</h2>
        <p>Choose one of the available CSV datasets to proceed with the analysis</p>
      </div>

      <div class="dataset-grid" *ngIf="availableDatasets.length > 0; else noDatasets">
        <div 
          class="dataset-card" 
          *ngFor="let dataset of availableDatasets"
          [class.selected]="selectedDataset?.fileName === dataset.fileName"
          (click)="selectDataset(dataset)"
        >
          <div class="dataset-icon">
            📊
          </div>
          <div class="dataset-info">
            <h3>{{ dataset.fileName }}</h3>
            <p class="dataset-type">{{ dataset.type }} Dataset</p>
            <p class="dataset-size">{{ dataset.fileSizeMB }} MB</p>
          </div>
          <div class="select-indicator" *ngIf="selectedDataset?.fileName === dataset.fileName">
            ✓
          </div>
        </div>
      </div>

      <ng-template #noDatasets>
        <div class="no-datasets">
          <div class="no-datasets-icon">📂</div>
          <h3>No datasets found</h3>
          <p>No CSV files were found in the data directory.</p>
          <button class="refresh-btn" (click)="loadAvailableDatasets()">🔄 Refresh</button>
        </div>
      </ng-template>

      <div class="dataset-metadata" *ngIf="metadata">
        <h3>📋 Dataset Summary</h3>
        <div class="metadata-grid">
          <div class="metadata-item">
            <span class="label">File:</span>
            <span class="value">{{ metadata.fileName }}</span>
          </div>
          <div class="metadata-item">
            <span class="label">Records:</span>
            <span class="value">{{ metadata.totalRecords.toLocaleString() }}</span>
          </div>
          <div class="metadata-item">
            <span class="label">Columns:</span>
            <span class="value">{{ metadata.totalColumns }}</span>
          </div>
          <div class="metadata-item">
            <span class="label">Pass Rate:</span>
            <span class="value">{{ metadata.passRate.toFixed(1) }}%</span>
          </div>
          <div class="metadata-item">
            <span class="label">Date Range:</span>
            <span class="value">{{ formatDate(metadata.earliestTimestamp) }} to {{ formatDate(metadata.latestTimestamp) }}</span>
          </div>
        </div>
      </div>

      <div class="action-buttons" *ngIf="selectedDataset">
        <button 
          class="load-btn" 
          (click)="loadDataset()"
          [disabled]="loadingDataset"
        >
          <span *ngIf="!loadingDataset">🚀 Load Dataset</span>
          <span *ngIf="loadingDataset">⏳ Loading...</span>
        </button>
      </div>

      <div class="error-message" *ngIf="error">
        <div class="error-icon">⚠️</div>
        <p>{{ error }}</p>
        <button class="retry-btn" (click)="loadAvailableDatasets()">Retry</button>
      </div>
    </div>
  `,
  styles: [`
    .upload-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .upload-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .upload-header h2 {
      color: #2c3e50;
      margin-bottom: 10px;
    }

    .upload-header p {
      color: #7f8c8d;
      font-size: 16px;
    }

    .dataset-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .dataset-card {
      background: white;
      border: 2px solid #ecf0f1;
      border-radius: 12px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .dataset-card:hover {
      border-color: #3498db;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(52, 152, 219, 0.15);
    }

    .dataset-card.selected {
      border-color: #27ae60;
      background: #f8fff9;
    }

    .dataset-icon {
      font-size: 2.5em;
      color: #3498db;
    }

    .dataset-info {
      flex: 1;
    }

    .dataset-info h3 {
      margin: 0 0 5px 0;
      color: #2c3e50;
      font-size: 16px;
      word-break: break-word;
    }

    .dataset-type {
      margin: 0 0 5px 0;
      color: #7f8c8d;
      font-size: 14px;
      font-weight: 500;
    }

    .dataset-size {
      margin: 0;
      color: #95a5a6;
      font-size: 12px;
    }

    .select-indicator {
      position: absolute;
      top: 15px;
      right: 15px;
      background: #27ae60;
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: bold;
    }

    .no-datasets {
      text-align: center;
      padding: 60px 20px;
      color: #7f8c8d;
    }

    .no-datasets-icon {
      font-size: 4em;
      margin-bottom: 20px;
    }

    .refresh-btn {
      background: #3498db;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      margin-top: 20px;
    }

    .refresh-btn:hover {
      background: #2980b9;
    }

    .dataset-metadata {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 25px;
      margin: 30px 0;
    }

    .dataset-metadata h3 {
      color: #2c3e50;
      margin-bottom: 20px;
      text-align: center;
    }

    .metadata-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
    }

    .metadata-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px;
      background: white;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }

    .label {
      font-weight: 600;
      color: #495057;
    }

    .value {
      color: #2c3e50;
      font-weight: 500;
    }

    .action-buttons {
      text-align: center;
      margin-top: 30px;
    }

    .load-btn {
      background: #27ae60;
      color: white;
      border: none;
      padding: 15px 30px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 600;
      transition: background 0.3s ease;
    }

    .load-btn:hover:not(:disabled) {
      background: #229954;
    }

    .load-btn:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }

    .error-message {
      background: #fff5f5;
      border: 1px solid #fed7d7;
      border-radius: 8px;
      padding: 20px;
      margin-top: 20px;
      text-align: center;
      color: #c53030;
    }

    .error-icon {
      font-size: 2em;
      margin-bottom: 10px;
    }

    .retry-btn {
      background: #e53e3e;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      margin-top: 10px;
    }

    .retry-btn:hover {
      background: #c53030;
    }
  `]
})
export class UploadDatasetComponent implements OnInit {
  availableDatasets: AvailableDataset[] = [];
  selectedDataset: AvailableDataset | null = null;
  metadata: DatasetMetadata | null = null;
  loading = false;
  loadingDataset = false;
  error = '';

  ngOnInit() {
    this.loadAvailableDatasets();
  }

  async loadAvailableDatasets() {
    this.loading = true;
    this.error = '';
    
    try {
      const response = await fetch('/api/available-datasets');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      this.availableDatasets = await response.json();
      console.log('Available datasets:', this.availableDatasets);
    } catch (error) {
      console.error('Error loading datasets:', error);
      this.error = 'Failed to load available datasets. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  selectDataset(dataset: AvailableDataset) {
    this.selectedDataset = dataset;
    this.metadata = null; // Clear previous metadata
  }

  async loadDataset() {
    if (!this.selectedDataset) return;
    
    this.loadingDataset = true;
    this.error = '';
    
    try {
      const response = await fetch('/api/load-dataset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: this.selectedDataset.fileName
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      this.metadata = await response.json();
      console.log('Dataset loaded:', this.metadata);
      
      // Emit event or navigate to next step
      // You can implement navigation logic here
      
    } catch (error) {
      console.error('Error loading dataset:', error);
      this.error = 'Failed to load dataset. Please try again.';
    } finally {
      this.loadingDataset = false;
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  }
}
