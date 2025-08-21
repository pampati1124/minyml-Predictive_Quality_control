import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface SimulationResult {
  timestamp: string;
  sampleId: string;
  prediction: string;
  confidence: number;
  temperature: number;
  pressure: number;
  humidity: number;
}

interface SimulationStatus {
  status: string;
  message: string;
  results: SimulationResult[];
  statistics: {
    totalPredictions: number;
    passCount: number;
    failCount: number;
    averageConfidence: number;
  };
}

@Component({
  selector: 'app-simulation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="simulation-container">
      <div class="progress-indicator mb-4">
        <div class="step">
          <span class="step-number">1</span>
          <span class="step-label">Select Dataset</span>
        </div>
        <div class="step">
          <span class="step-number">2</span>
          <span class="step-label">Date Ranges</span>
        </div>
        <div class="step">
          <span class="step-number">3</span>
          <span class="step-label">Model Training</span>
        </div>
        <div class="step active">
          <span class="step-number">4</span>
          <span class="step-label">Simulation</span>
        </div>
      </div>

      <div class="row">
        <div class="col-md-10 mx-auto">
          <div class="card">
            <div class="card-header">
              <h4 class="mb-0">Real-Time Prediction Simulation</h4>
              <p class="text-muted mb-0">Simulate model inference on historical test data</p>
            </div>
            <div class="card-body">
              <div class="text-center mb-4" *ngIf="!simulationStarted">
                <button class="btn btn-primary btn-lg" 
                        (click)="startSimulation()" 
                        [disabled]="starting">
                  <span *ngIf="starting" class="spinner-border spinner-border-sm me-2"></span>
                  {{ starting ? 'Starting...' : 'Start Simulation' }}
                </button>
                <p class="text-muted mt-2">Click to begin real-time prediction simulation</p>
              </div>

              <div class="simulation-controls mb-4" *ngIf="simulationStarted && !simulationCompleted">
                <div class="alert alert-info">
                  <div class="row align-items-center">
                    <div class="col-md-8">
                      <strong>Status:</strong> {{ simulationStatus?.status || 'Running' }}<br>
                      <strong>Predictions:</strong> {{ simulationStatus?.statistics?.totalPredictions || 0 }}
                    </div>
                    <div class="col-md-4 text-end">
                      <button class="btn btn-danger" (click)="stopSimulation()">
                        <i class="bi bi-stop"></i> Stop Simulation
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="simulation-results" *ngIf="simulationStatus && simulationStatus.results.length > 0">
                <h5>Simulation Results</h5>
                
                <div class="row mb-4">
                  <div class="col-md-3">
                    <div class="stat-card total">
                      <h6>Total Predictions</h6>
                      <div class="stat-value">{{ simulationStatus.statistics.totalPredictions }}</div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="stat-card pass">
                      <h6>Pass Count</h6>
                      <div class="stat-value">{{ simulationStatus.statistics.passCount }}</div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="stat-card fail">
                      <h6>Fail Count</h6>
                      <div class="stat-value">{{ simulationStatus.statistics.failCount }}</div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="stat-card confidence">
                      <h6>Avg Confidence</h6>
                      <div class="stat-value">{{ simulationStatus.statistics.averageConfidence }}%</div>
                    </div>
                  </div>
                </div>

                <div class="results-table">
                  <h6>Recent Predictions</h6>
                  <div class="table-responsive">
                    <table class="table table-sm">
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Sample ID</th>
                          <th>Prediction</th>
                          <th>Confidence</th>
                          <th>Temperature</th>
                          <th>Pressure</th>
                          <th>Humidity</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr *ngFor="let result of simulationStatus.results.slice(-10)">
                          <td>{{ formatTime(result.timestamp) }}</td>
                          <td>{{ result.sampleId }}</td>
                          <td>
                            <span class="badge" [class]="result.prediction === 'Pass' ? 'bg-success' : 'bg-danger'">
                              {{ result.prediction }}
                            </span>
                          </td>
                          <td>{{ result.confidence }}%</td>
                          <td>{{ result.temperature }}°C</td>
                          <td>{{ result.pressure }} hPa</td>
                          <td>{{ result.humidity }}%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div class="text-center mt-4" *ngIf="simulationCompleted">
                <div class="alert alert-success">
                  <h6><i class="bi bi-check-circle me-2"></i>Simulation Completed!</h6>
                  <p class="mb-0">The simulation has finished. You can view the results above.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .simulation-container {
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

    .stat-card {
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #e9ecef;
      margin-bottom: 1rem;
    }

    .stat-card.total {
      background: #e9ecef;
      border-color: #6c757d;
    }

    .stat-card.pass {
      background: #d4edda;
      border-color: #c3e6cb;
    }

    .stat-card.fail {
      background: #f8d7da;
      border-color: #f5c6cb;
    }

    .stat-card.confidence {
      background: #d1ecf1;
      border-color: #bee5eb;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #495057;
    }

    .results-table {
      margin-top: 2rem;
    }

    .table th {
      background-color: #f8f9fa;
      font-weight: 600;
    }
  `]
})
export class SimulationComponent implements OnInit, OnDestroy {
  simulationStarted = false;
  simulationCompleted = false;
  starting = false;
  simulationStatus: SimulationStatus | null = null;
  private statusInterval: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    // Check if simulation is already running
    this.checkSimulationStatus();
  }

  ngOnDestroy() {
    if (this.statusInterval) {
      clearInterval(this.statusInterval);
    }
  }

  async startSimulation() {
    this.starting = true;
    
    const simulationRequest = {
      simulationStart: '2021-10-01',
      simulationEnd: '2021-12-31'
    };

    try {
      const response = await this.http.post<any>(
        'http://localhost:5000/api/IntelliInspect/start-simulation',
        simulationRequest
      ).toPromise();

      this.simulationStarted = true;
      this.startStatusPolling();
    } catch (error) {
      console.error('Failed to start simulation:', error);
      alert('Failed to start simulation. Please try again.');
    } finally {
      this.starting = false;
    }
  }

  async stopSimulation() {
    try {
      await this.http.post<any>(
        'http://localhost:5000/api/IntelliInspect/stop-simulation',
        {}
      ).toPromise();

      this.simulationStarted = false;
      this.simulationCompleted = true;
      if (this.statusInterval) {
        clearInterval(this.statusInterval);
      }
    } catch (error) {
      console.error('Failed to stop simulation:', error);
    }
  }

  private async checkSimulationStatus() {
    try {
      const response = await this.http.get<SimulationStatus>(
        'http://localhost:5000/api/IntelliInspect/simulation-status'
      ).toPromise();

      if (response) {
        this.simulationStatus = response;
        if (response.status === 'running') {
          this.simulationStarted = true;
          this.startStatusPolling();
        } else if (response.status === 'completed') {
          this.simulationCompleted = true;
        }
      }
    } catch (error) {
      console.error('Failed to check simulation status:', error);
    }
  }

  private startStatusPolling() {
    this.statusInterval = setInterval(async () => {
      try {
        const response = await this.http.get<SimulationStatus>(
          'http://localhost:5000/api/IntelliInspect/simulation-status'
        ).toPromise();

        if (response) {
          this.simulationStatus = response;
          if (response.status === 'completed') {
            this.simulationCompleted = true;
            this.simulationStarted = false;
            clearInterval(this.statusInterval);
          }
        }
      } catch (error) {
        console.error('Failed to poll simulation status:', error);
      }
    }, 2000);
  }

  formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString();
  }
}
