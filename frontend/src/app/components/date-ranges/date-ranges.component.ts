import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface DateRange {
  startDate: string;
  endDate: string;
}

interface DateRangeValidation {
  trainingPeriod: DateRange;
  testingPeriod: DateRange;
  simulationPeriod: DateRange;
}

interface DateRangeValidationResult {
  isValid: boolean;
  message: string;
  trainingRecords: number;
  testingRecords: number;
  simulationRecords: number;
  monthlyBreakdown: any[];
}

@Component({
  selector: 'app-date-ranges',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="date-ranges-container">
      <div class="progress-indicator mb-4">
        <div class="step">
          <span class="step-number">1</span>
          <span class="step-label">Select Dataset</span>
        </div>
        <div class="step active">
          <span class="step-number">2</span>
          <span class="step-label">Date Ranges</span>
        </div>
        <div class="step">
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
              <h4 class="mb-0">Configure Date Ranges</h4>
              <p class="text-muted mb-0">Define time-based splits for training, testing, and simulation</p>
            </div>
            <div class="card-body">
              <form [formGroup]="dateForm" (ngSubmit)="validateRanges()">
                <div class="row">
                  <div class="col-md-4">
                    <div class="period-card training">
                      <h5><i class="bi bi-calendar-check me-2"></i>Training Period</h5>
                      <div class="form-group">
                        <label>Start Date</label>
                        <input type="date" 
                               class="form-control" 
                               formControlName="trainingStartDate"
                               [min]="minDate"
                               [max]="maxDate">
                      </div>
                      <div class="form-group">
                        <label>End Date</label>
                        <input type="date" 
                               class="form-control" 
                               formControlName="trainingEndDate"
                               [min]="minDate"
                               [max]="maxDate">
                      </div>
                    </div>
                  </div>

                  <div class="col-md-4">
                    <div class="period-card testing">
                      <h5><i class="bi bi-calendar-x me-2"></i>Testing Period</h5>
                      <div class="form-group">
                        <label>Start Date</label>
                        <input type="date" 
                               class="form-control" 
                               formControlName="testingStartDate"
                               [min]="minDate"
                               [max]="maxDate">
                      </div>
                      <div class="form-group">
                        <label>End Date</label>
                        <input type="date" 
                               class="form-control" 
                               formControlName="testingEndDate"
                               [min]="minDate"
                               [max]="maxDate">
                      </div>
                    </div>
                  </div>

                  <div class="col-md-4">
                    <div class="period-card simulation">
                      <h5><i class="bi bi-calendar-play me-2"></i>Simulation Period</h5>
                      <div class="form-group">
                        <label>Start Date</label>
                        <input type="date" 
                               class="form-control" 
                               formControlName="simulationStartDate"
                               [min]="minDate"
                               [max]="maxDate">
                      </div>
                      <div class="form-group">
                        <label>End Date</label>
                        <input type="date" 
                               class="form-control" 
                               formControlName="simulationEndDate"
                               [min]="minDate"
                               [max]="maxDate">
                      </div>
                    </div>
                  </div>
                </div>

                <div class="text-center mt-4">
                  <button type="submit" 
                          class="btn btn-primary btn-lg" 
                          [disabled]="validating || !dateForm.valid">
                    <span *ngIf="validating" class="spinner-border spinner-border-sm me-2"></span>
                    {{ validating ? 'Validating...' : 'Validate Ranges' }}
                  </button>
                </div>
              </form>

              <div class="validation-result mt-4" *ngIf="validationResult">
                <div class="alert" [class]="validationResult.isValid ? 'alert-success' : 'alert-danger'">
                  <h6>
                    <i class="bi" [class]="validationResult.isValid ? 'bi-check-circle' : 'bi-exclamation-triangle'"></i>
                    {{ validationResult.message }}
                  </h6>
                </div>

                <div class="row" *ngIf="validationResult.isValid">
                  <div class="col-md-4">
                    <div class="summary-card training">
                      <h6>Training Period</h6>
                      <div class="record-count">{{ validationResult.trainingRecords.toLocaleString() }} records</div>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="summary-card testing">
                      <h6>Testing Period</h6>
                      <div class="record-count">{{ validationResult.testingRecords.toLocaleString() }} records</div>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="summary-card simulation">
                      <h6>Simulation Period</h6>
                      <div class="record-count">{{ validationResult.simulationRecords.toLocaleString() }} records</div>
                    </div>
                  </div>
                </div>

                <div class="text-center mt-4" *ngIf="validationResult.isValid">
                  <button class="btn btn-success btn-lg" (click)="proceedToNext()">
                    Next: Model Training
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
    .date-ranges-container {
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

    .period-card {
      padding: 1.5rem;
      border-radius: 10px;
      border: 2px solid #e9ecef;
      height: 100%;
      transition: all 0.3s ease;
    }

    .period-card.training {
      border-color: #28a745;
      background: linear-gradient(135deg, #f8fff9, #e8f5e8);
    }

    .period-card.testing {
      border-color: #ffc107;
      background: linear-gradient(135deg, #fffdf8, #fef9e8);
    }

    .period-card.simulation {
      border-color: #17a2b8;
      background: linear-gradient(135deg, #f8fdff, #e8f5f8);
    }

    .period-card h5 {
      color: #495057;
      margin-bottom: 1.5rem;
      text-align: center;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      font-weight: 600;
      color: #495057;
      margin-bottom: 0.5rem;
    }

    .summary-card {
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #e9ecef;
    }

    .summary-card.training {
      background: #d4edda;
      border-color: #c3e6cb;
    }

    .summary-card.testing {
      background: #fff3cd;
      border-color: #ffeaa7;
    }

    .summary-card.simulation {
      background: #d1ecf1;
      border-color: #bee5eb;
    }

    .record-count {
      font-size: 1.5rem;
      font-weight: bold;
      color: #495057;
    }
  `]
})
export class DateRangesComponent implements OnInit {
  dateForm: FormGroup;
  validationResult: DateRangeValidationResult | null = null;
  validating = false;
  minDate = '2021-01-01';
  maxDate = '2021-12-31';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    // Initialize form with default dates
    this.dateForm = this.fb.group({
      trainingStartDate: ['2021-01-01', Validators.required],
      trainingEndDate: ['2021-06-30', Validators.required],
      testingStartDate: ['2021-07-01', Validators.required],
      testingEndDate: ['2021-09-30', Validators.required],
      simulationStartDate: ['2021-10-01', Validators.required],
      simulationEndDate: ['2021-12-31', Validators.required]
    });
  }

  async validateRanges() {
    this.validating = true;
    
    const validationRequest: DateRangeValidation = {
      trainingPeriod: {
        startDate: this.dateForm.get('trainingStartDate')?.value,
        endDate: this.dateForm.get('trainingEndDate')?.value
      },
      testingPeriod: {
        startDate: this.dateForm.get('testingStartDate')?.value,
        endDate: this.dateForm.get('testingEndDate')?.value
      },
      simulationPeriod: {
        startDate: this.dateForm.get('simulationStartDate')?.value,
        endDate: this.dateForm.get('simulationEndDate')?.value
      }
    };

    try {
      const response = await this.http.post<DateRangeValidationResult>(
        'http://localhost:5000/api/IntelliInspect/validate-date-ranges',
        validationRequest
      ).toPromise();

      this.validationResult = response || null;
    } catch (error) {
      console.error('Validation failed:', error);
      alert('Failed to validate date ranges. Please try again.');
    } finally {
      this.validating = false;
    }
  }

  proceedToNext() {
    this.router.navigate(['/training']);
  }
}
