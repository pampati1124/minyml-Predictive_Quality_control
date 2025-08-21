import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface TrainingMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  confusion_matrix: number[][];
  training_metrics: {
    epochs: number[];
    accuracy: number[];
    loss: number[];
  };
}

@Component({
  selector: 'app-model-training',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="training-container">
      <div class="progress-indicator mb-4">
        <div class="step">
          <span class="step-number">1</span>
          <span class="step-label">Select Dataset</span>
        </div>
        <div class="step">
          <span class="step-number">2</span>
          <span class="step-label">Date Ranges</span>
        </div>
        <div class="step active">
          <span class="step-number">3</span>
          <span class="step-label">Model Training</span>
        </div>
        <div class="step">
          <span class="step-number">4</span>
          <span class="step-label">Simulation</span>
        </div>
      </div>

      <div class="row">
        <div class="col-md-10 mx-auto">
          <div class="card">
            <div class="card-header">
              <h4 class="mb-0">Model Training & Evaluation</h4>
              <p class="text-muted mb-0">Train the machine learning model and view performance metrics</p>
            </div>
            <div class="card-body">
              <div class="text-center mb-4" *ngIf="!trainingCompleted">
                <button class="btn btn-primary btn-lg" 
                        (click)="trainModel()" 
                        [disabled]="training">
                  <span *ngIf="training" class="spinner-border spinner-border-sm me-2"></span>
                  {{ training ? 'Training Model...' : 'Train Model' }}
                </button>
                <p class="text-muted mt-2">Click to start training the model with configured date ranges</p>
              </div>

              <div class="training-results" *ngIf="trainingCompleted && metrics">
                <div class="alert alert-success">
                  <h6><i class="bi bi-check-circle me-2"></i>Model Trained Successfully!</h6>
                </div>

                <div class="row mb-4">
                  <div class="col-md-3">
                    <div class="metric-card accuracy">
                      <h6>Accuracy</h6>
                      <div class="metric-value">{{ metrics.accuracy }}%</div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="metric-card precision">
                      <h6>Precision</h6>
                      <div class="metric-value">{{ metrics.precision }}%</div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="metric-card recall">
                      <h6>Recall</h6>
                      <div class="metric-value">{{ metrics.recall }}%</div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="metric-card f1">
                      <h6>F1-Score</h6>
                      <div class="metric-value">{{ metrics.f1_score }}%</div>
                    </div>
                  </div>
                </div>

                <div class="text-center">
                  <button class="btn btn-success btn-lg" (click)="proceedToNext()">
                    Next: Start Simulation
                    <i class="bi bi-arrow-right ms-2"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .training-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .progress-indicator {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f8f9fa;
      padding: 1rem;
      border-radius: 10px;
    }

    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: #6c757d;
    }

    .step.active {
      color: #0d6efd;
      font-weight: bold;
    }

    .step-number {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #e9ecef;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.5rem;
      font-weight: bold;
    }

    .step.active .step-number {
      background: #0d6efd;
      color: white;
    }

    .metric-card {
      padding: 1.5rem;
      border-radius: 10px;
      text-align: center;
      border: 2px solid #e9ecef;
      margin-bottom: 1rem;
    }

    .metric-card.accuracy {
      border-color: #28a745;
      background: linear-gradient(135deg, #f8fff9, #e8f5e8);
    }

    .metric-card.precision {
      border-color: #17a2b8;
      background: linear-gradient(135deg, #f8fdff, #e8f5f8);
    }

    .metric-card.recall {
      border-color: #ffc107;
      background: linear-gradient(135deg, #fffdf8, #fef9e8);
    }

    .metric-card.f1 {
      border-color: #6f42c1;
      background: linear-gradient(135deg, #fdf8ff, #f8f0ff);
    }

    .metric-value {
      font-size: 2rem;
      font-weight: bold;
      color: #495057;
    }
  `]
})
export class ModelTrainingComponent {
  training = false;
  trainingCompleted = false;
  metrics: TrainingMetrics | null = null;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  async trainModel() {
    this.training = true;
    
    const trainingRequest = {
      trainStart: '2021-01-01',
      trainEnd: '2021-06-30',
      testStart: '2021-07-01',
      testEnd: '2021-09-30'
    };

    try {
      const response = await this.http.post<TrainingMetrics>(
        'http://localhost:5000/api/IntelliInspect/train-model',
        trainingRequest
      ).toPromise();

      this.metrics = response || null;
      this.trainingCompleted = true;
    } catch (error) {
      console.error('Training failed:', error);
      alert('Failed to train model. Please try again.');
    } finally {
      this.training = false;
    }
  }

  proceedToNext() {
    this.router.navigate(['/simulation']);
  }
}
