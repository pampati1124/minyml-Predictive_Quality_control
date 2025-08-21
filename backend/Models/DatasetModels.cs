namespace IntelliInspect.API.Models;

public class AvailableDataset
{
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public double FileSizeMB { get; set; }
    public string Type { get; set; } = string.Empty;
}

public class LoadDatasetRequest
{
    public string FileName { get; set; } = string.Empty;
}

public class DatasetMetadata
{
    public string FileName { get; set; } = string.Empty;
    public int TotalRecords { get; set; }
    public int TotalColumns { get; set; }
    public double PassRate { get; set; }
    public DateTime EarliestTimestamp { get; set; }
    public DateTime LatestTimestamp { get; set; }
}

public class DateRange
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}

public class DateRangeValidation
{
    public DateRange TrainingPeriod { get; set; } = new();
    public DateRange TestingPeriod { get; set; } = new();
    public DateRange SimulationPeriod { get; set; } = new();
}

public class DateRangeValidationResult
{
    public bool IsValid { get; set; }
    public string Message { get; set; } = string.Empty;
    public int TrainingRecords { get; set; }
    public int TestingRecords { get; set; }
    public int SimulationRecords { get; set; }
    public List<MonthlyRecordCount> MonthlyBreakdown { get; set; } = new();
}

public class MonthlyRecordCount
{
    public string Month { get; set; } = string.Empty;
    public int Count { get; set; }
    public string Period { get; set; } = string.Empty; // Training, Testing, Simulation
}

public class TrainingRequest
{
    public DateTime trainStart { get; set; }
    public DateTime trainEnd { get; set; }
    public DateTime testStart { get; set; }
    public DateTime testEnd { get; set; }
}

public class SimulationRequest
{
    public DateTime simulationStart { get; set; }
    public DateTime simulationEnd { get; set; }
}

public class PredictionResult
{
    public DateTime Timestamp { get; set; }
    public string SampleId { get; set; } = string.Empty;
    public string Prediction { get; set; } = string.Empty; // Pass/Fail
    public double Confidence { get; set; }
    public double Temperature { get; set; }
    public double Pressure { get; set; }
    public double Humidity { get; set; }
}

public class SimulationStatistics
{
    public int TotalPredictions { get; set; }
    public int PassCount { get; set; }
    public int FailCount { get; set; }
    public double AverageConfidence { get; set; }
}
