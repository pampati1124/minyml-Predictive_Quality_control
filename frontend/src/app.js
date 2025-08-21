// Global variables
let currentStep = 1;
let selectedDataset = null;
let datasetMetadata = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setDefaultDates();
    loadAvailableDatasets();
});

// Setup event listeners
function setupEventListeners() {
    // Date range form
    document.getElementById('dateRangeForm').addEventListener('submit', handleDateRangeSubmit);
}

// Set default dates
function setDefaultDates() {
    const today = new Date();
    const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
    const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 6, today.getDate());
    const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate());
    
    document.getElementById('trainingStart').value = oneYearAgo.toISOString().split('T')[0];
    document.getElementById('trainingEnd').value = sixMonthsAgo.toISOString().split('T')[0];
    document.getElementById('testingStart').value = sixMonthsAgo.toISOString().split('T')[0];
    document.getElementById('testingEnd').value = threeMonthsAgo.toISOString().split('T')[0];
    document.getElementById('simulationStart').value = threeMonthsAgo.toISOString().split('T')[0];
    document.getElementById('simulationEnd').value = today.toISOString().split('T')[0];
}

// Load available datasets
async function loadAvailableDatasets() {
    try {
        const response = await fetch('/api/available-datasets');
        if (response.ok) {
            const data = await response.json();
            displayAvailableDatasets(data.datasets || []);
        } else {
            throw new Error('Failed to load datasets');
        }
    } catch (error) {
        console.error('Failed to load datasets:', error);
        showError('Failed to load available datasets. Please check if the backend service is running.');
    }
}

// Display available datasets
function displayAvailableDatasets(datasets) {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const datasetsDiv = document.getElementById('datasets');
    const noDatasets = document.getElementById('noDatasets');

    loading.classList.add('hidden');

    if (datasets.length === 0) {
        noDatasets.classList.remove('hidden');
        return;
    }

    if (error.classList.contains('hidden') === false) {
        error.classList.add('hidden');
    }

    let datasetsHTML = '';
    datasets.forEach(dataset => {
        const badgeClass = `badge-${dataset.type.toLowerCase()}`;
        datasetsHTML += `
            <div class="dataset-card" onclick="selectDataset('${dataset.fileName}')" data-filename="${dataset.fileName}">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <div class="dataset-type-badge ${badgeClass}">${dataset.type}</div>
                    <div class="text-muted">${dataset.fileSizeMB} MB</div>
                </div>
                <div class="dataset-name">
                    <i class="bi bi-file-earmark-text me-2"></i>
                    ${dataset.fileName}
                </div>
            </div>
        `;
    });

    datasetsDiv.innerHTML = datasetsHTML;
    datasetsDiv.classList.remove('hidden');
}

// Select a dataset
function selectDataset(fileName) {
    // Remove previous selection
    document.querySelectorAll('.dataset-card').forEach(card => {
        card.classList.remove('selected');
    });

    // Select current dataset
    const selectedCard = document.querySelector(`[data-filename="${fileName}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }

    selectedDataset = fileName;
    
    // Show load button
    document.getElementById('loadButton').classList.remove('hidden');
    
    // Hide dataset info if it was shown
    document.getElementById('selectedDatasetInfo').classList.add('hidden');
}

// Load selected dataset
async function loadSelectedDataset() {
    if (!selectedDataset) return;

    const loadBtn = document.getElementById('loadDatasetBtn');
    const originalText = loadBtn.innerHTML;
    
    loadBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Loading Dataset...';
    loadBtn.disabled = true;

    try {
        const response = await fetch('/api/load-dataset', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fileName: selectedDataset })
        });

        if (response.ok) {
            datasetMetadata = await response.json();
            displayDatasetInfo(datasetMetadata);
        } else {
            const error = await response.json();
            throw new Error(error.message || 'Failed to load dataset');
        }
    } catch (error) {
        console.error('Failed to load dataset:', error);
        alert('Failed to load dataset: ' + error.message);
    } finally {
        loadBtn.innerHTML = originalText;
        loadBtn.disabled = false;
    }
}

// Display dataset information
function displayDatasetInfo(metadata) {
    document.getElementById('fileName').textContent = metadata.fileName;
    document.getElementById('totalRecords').textContent = metadata.totalRecords.toLocaleString();
    document.getElementById('totalColumns').textContent = metadata.totalColumns;
    document.getElementById('passRate').textContent = metadata.passRate.toFixed(1) + '%';
    document.getElementById('dateRange').textContent = 
        formatDate(metadata.earliestTimestamp) + ' to ' + formatDate(metadata.latestTimestamp);

    document.getElementById('selectedDatasetInfo').classList.remove('hidden');
    document.getElementById('loadButton').classList.add('hidden');
}

// Handle date range submission
async function handleDateRangeSubmit(e) {
    e.preventDefault();
    
    const formData = {
        trainingPeriod: {
            startDate: document.getElementById('trainingStart').value,
            endDate: document.getElementById('trainingEnd').value
        },
        testingPeriod: {
            startDate: document.getElementById('testingStart').value,
            endDate: document.getElementById('testingEnd').value
        },
        simulationPeriod: {
            startDate: document.getElementById('simulationStart').value,
            endDate: document.getElementById('simulationEnd').value
        }
    };
    
    try {
        const response = await fetch('/api/validate-date-ranges', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            const result = await response.json();
            displayValidationResult(result);
            
            if (result.isValid) {
                // Update record counts
                document.getElementById('trainingRecords').value = result.trainingRecords;
                document.getElementById('testingRecords').value = result.testingRecords;
                document.getElementById('simulationRecords').value = result.simulationRecords;
                
                // Move to next step
                setTimeout(() => goToStep(3), 1000);
            }
        } else {
            const error = await response.json();
            throw new Error(error.message || 'Validation failed');
        }
    } catch (error) {
        console.error('Validation failed:', error);
        alert('Validation failed: ' + error.message);
    }
}

// Display validation result
function displayValidationResult(result) {
    const validationDiv = document.getElementById('validationResult');
    const alertClass = result.isValid ? 'success' : 'danger';
    const icon = result.isValid ? 'check-circle' : 'exclamation-triangle';
    
    validationDiv.innerHTML = `
        <div class="alert alert-${alertClass}">
            <i class="bi bi-${icon}"></i> ${result.message}
        </div>
    `;
    validationDiv.classList.remove('hidden');
}

// Train model
async function trainModel() {
    document.getElementById('trainingProgress').classList.remove('hidden');
    
    try {
        const response = await fetch('/api/train-model', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                trainStart: document.getElementById('trainingStart').value,
                trainEnd: document.getElementById('trainingEnd').value,
                testStart: document.getElementById('testingStart').value,
                testEnd: document.getElementById('testingEnd').value
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            displayTrainingResults(result);
            
            // Move to next step
            setTimeout(() => goToStep(4), 1000);
        } else {
            const error = await response.json();
            throw new Error(error.message || 'Training failed');
        }
    } catch (error) {
        console.error('Training failed:', error);
        alert('Training failed: ' + error.message);
    } finally {
        document.getElementById('trainingProgress').classList.add('hidden');
    }
}

// Display training results
function displayTrainingResults(result) {
    document.getElementById('accuracy').textContent = result.accuracy + '%';
    document.getElementById('f1Score').textContent = result.f1_score + '%';
    document.getElementById('trainingResults').classList.remove('hidden');
}

// Start simulation
async function startSimulation() {
    document.getElementById('simulationStatus').classList.remove('hidden');
    
    try {
        const response = await fetch('/api/start-simulation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                simulationStart: document.getElementById('simulationStart').value,
                simulationEnd: document.getElementById('simulationEnd').value
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            showAlert('Simulation started successfully!', 'success');
            
            // Start polling for simulation status
            pollSimulationStatus();
        } else {
            const error = await response.json();
            throw new Error(error.message || 'Simulation failed to start');
        }
    } catch (error) {
        console.error('Simulation failed:', error);
        alert('Simulation failed: ' + error.message);
    }
}

// Poll simulation status
async function pollSimulationStatus() {
    const interval = setInterval(async () => {
        try {
            const response = await fetch('/api/simulation-status');
            if (response.ok) {
                const status = await response.json();
                document.getElementById('predictionCount').textContent = status.statistics?.totalPredictions || 0;
                
                if (status.status === 'completed') {
                    clearInterval(interval);
                    document.getElementById('simStatus').textContent = 'Completed';
                    showAlert('Simulation completed!', 'success');
                }
            }
        } catch (error) {
            console.error('Error polling simulation status:', error);
        }
    }, 2000);
}

// Stop simulation
async function stopSimulation() {
    try {
        const response = await fetch('/api/stop-simulation', {
            method: 'POST'
        });
        
        if (response.ok) {
            document.getElementById('simStatus').textContent = 'Stopped';
            showAlert('Simulation stopped.', 'warning');
        }
    } catch (error) {
        console.error('Failed to stop simulation:', error);
        alert('Failed to stop simulation: ' + error.message);
    }
}

// Navigate to step
function goToStep(step) {
    // Hide all step content
    document.querySelectorAll('.step-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // Show target step content
    document.getElementById(`step${step}-content`).classList.remove('hidden');
    
    // Update step indicators
    document.querySelectorAll('.step').forEach((stepEl, index) => {
        stepEl.classList.remove('active', 'completed');
        if (index + 1 < step) {
            stepEl.classList.add('completed');
        } else if (index + 1 === step) {
            stepEl.classList.add('active');
        }
    });
    
    currentStep = step;
}

// Show error
function showError(message) {
    const error = document.getElementById('error');
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    error.classList.remove('hidden');
}

// Show alert
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Insert at the top of the container
    const container = document.querySelector('.container-fluid');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}
