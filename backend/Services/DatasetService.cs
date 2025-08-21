using CsvHelper;
using IntelliInspect.API.Models;
using System.Globalization;
using System.Text;

namespace IntelliInspect.API.Services;

public class DatasetService
{
    private List<Dictionary<string, object>> _dataset = new();
    private DatasetMetadata? _metadata;
    private readonly string _dataDirectory;
    private readonly ILogger<DatasetService> _logger;

    public DatasetService(ILogger<DatasetService> logger)
    {
        _logger = logger;
        // Set data directory to the mounted volume where CSV files are located
        _dataDirectory = "/data";
    }

    public List<AvailableDataset> GetAvailableDatasets()
    {
        var datasets = new List<AvailableDataset>();
        
        try
        {
            var csvFiles = Directory.GetFiles(_dataDirectory, "*.csv");
            
            foreach (var file in csvFiles)
            {
                var fileName = Path.GetFileName(file);
                var fileInfo = new FileInfo(file);
                
                datasets.Add(new AvailableDataset
                {
                    FileName = fileName,
                    FilePath = file,
                    FileSize = fileInfo.Length,
                    FileSizeMB = Math.Round(fileInfo.Length / (1024.0 * 1024.0), 2),
                    Type = GetDatasetType(fileName)
                });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading available datasets");
        }
        
        return datasets;
    }

    private string GetDatasetType(string fileName)
    {
        if (fileName.Contains("train"))
            return "Training";
        else if (fileName.Contains("test"))
            return "Testing";
        else if (fileName.Contains("sample"))
            return "Sample";
        else
            return "Unknown";
    }

    public async Task<DatasetMetadata> LoadDatasetAsync(string fileName)
    {
        try
        {
            var filePath = Path.Combine(_dataDirectory, fileName);
            
            if (!File.Exists(filePath))
                throw new ArgumentException($"File {fileName} not found");

            using var reader = new StreamReader(filePath);
            using var csv = new CsvReader(reader, CultureInfo.InvariantCulture);

            var records = new List<Dictionary<string, object>>();
            var headers = new List<string>();

            // Read headers
            if (await csv.ReadAsync())
            {
                headers = csv.HeaderRecord?.ToList() ?? new List<string>();
            }

            // Read first 1000 rows for metadata calculation (to avoid memory issues with large files)
            var maxRows = 1000;
            var rowIndex = 0;
            var startDate = new DateTime(2021, 1, 1, 0, 0, 0);

            while (await csv.ReadAsync() && rowIndex < maxRows)
            {
                var record = new Dictionary<string, object>();
                var syntheticTimestamp = startDate.AddSeconds(rowIndex);

                for (int i = 0; i < headers.Count; i++)
                {
                    var value = csv.GetField(i);
                    record[headers[i]] = value ?? "";
                }

                // Add synthetic timestamp
                record["synthetic_timestamp"] = syntheticTimestamp;
                records.Add(record);
                rowIndex++;
            }

            // Get total row count from file
            var totalRows = await GetTotalRowCount(filePath);
            
            _dataset = records;

            // Calculate metadata
            _metadata = new DatasetMetadata
            {
                FileName = fileName,
                TotalRecords = totalRows,
                TotalColumns = headers.Count + 1, // +1 for synthetic timestamp
                PassRate = CalculatePassRate(records),
                EarliestTimestamp = startDate,
                LatestTimestamp = startDate.AddSeconds(totalRows - 1)
            };

            return _metadata;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading dataset {FileName}", fileName);
            throw;
        }
    }

    private async Task<int> GetTotalRowCount(string filePath)
    {
        try
        {
            var lineCount = 0;
            using var reader = new StreamReader(filePath);
            while (await reader.ReadLineAsync() != null)
            {
                lineCount++;
            }
            return lineCount - 1; // Subtract header row
        }
        catch
        {
            return 1000; // Fallback value
        }
    }

    public async Task<DatasetMetadata> ProcessDatasetAsync(IFormFile file)
    {
        // This method is kept for backward compatibility but now redirects to LoadDatasetAsync
        throw new NotImplementedException("File upload is no longer supported. Please use the available datasets.");
    }

    public DatasetMetadata? GetMetadata() => _metadata;

    public List<Dictionary<string, object>> GetDataset() => _dataset;

    public DateRangeValidationResult ValidateDateRanges(DateRangeValidation validation)
    {
        if (_dataset.Count == 0)
            return new DateRangeValidationResult { IsValid = false, Message = "No dataset loaded" };

        var result = new DateRangeValidationResult();

        // Validate date logic
        if (validation.TrainingPeriod.StartDate >= validation.TrainingPeriod.EndDate)
        {
            result.IsValid = false;
            result.Message = "Training period start must be before end";
            return result;
        }

        if (validation.TestingPeriod.StartDate <= validation.TrainingPeriod.EndDate)
        {
            result.IsValid = false;
            result.Message = "Testing period must start after training period ends";
            return result;
        }

        if (validation.SimulationPeriod.StartDate <= validation.TestingPeriod.EndDate)
        {
            result.IsValid = false;
            result.Message = "Simulation period must start after testing period ends";
            return result;
        }

        // Count records in each period
        result.TrainingRecords = CountRecordsInRange(validation.TrainingPeriod.StartDate, validation.TrainingPeriod.EndDate);
        result.TestingRecords = CountRecordsInRange(validation.TestingPeriod.StartDate, validation.TestingPeriod.EndDate);
        result.SimulationRecords = CountRecordsInRange(validation.SimulationPeriod.StartDate, validation.SimulationPeriod.EndDate);

        // Generate monthly breakdown
        result.MonthlyBreakdown = GenerateMonthlyBreakdown(validation);

        result.IsValid = true;
        result.Message = "Date ranges validated successfully!";

        return result;
    }

    public List<Dictionary<string, object>> GetDataForPeriod(DateTime start, DateTime end)
    {
        return _dataset.Where(record =>
        {
            if (record.TryGetValue("synthetic_timestamp", out var timestamp))
            {
                if (timestamp is DateTime dt)
                    return dt >= start && dt <= end;
            }
            return false;
        }).ToList();
    }

    private double CalculatePassRate(List<Dictionary<string, object>> records)
    {
        var passCount = records.Count(r => 
            r.TryGetValue("Response", out var response) && 
            response?.ToString() == "1");
        
        return records.Count > 0 ? (double)passCount / records.Count * 100 : 0;
    }

    private int CountRecordsInRange(DateTime start, DateTime end)
    {
        return _dataset.Count(record =>
        {
            if (record.TryGetValue("synthetic_timestamp", out var timestamp))
            {
                if (timestamp is DateTime dt)
                    return dt >= start && dt <= end;
            }
            return false;
        });
    }

    private List<MonthlyRecordCount> GenerateMonthlyBreakdown(DateRangeValidation validation)
    {
        var breakdown = new List<MonthlyRecordCount>();
        var allMonths = new HashSet<string>();

        // Get all months in the dataset
        foreach (var record in _dataset)
        {
            if (record.TryGetValue("synthetic_timestamp", out var timestamp) && timestamp is DateTime dt)
            {
                allMonths.Add(dt.ToString("yyyy-MM"));
            }
        }

        // Generate breakdown for each month
        foreach (var month in allMonths.OrderBy(m => m))
        {
            var monthStart = DateTime.ParseExact(month + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture);
            var monthEnd = monthStart.AddMonths(1).AddDays(-1);

            var trainingCount = CountRecordsInRange(
                monthStart > validation.TrainingPeriod.StartDate ? monthStart : validation.TrainingPeriod.StartDate,
                monthEnd < validation.TrainingPeriod.EndDate ? monthEnd : validation.TrainingPeriod.EndDate);

            var testingCount = CountRecordsInRange(
                monthStart > validation.TestingPeriod.StartDate ? monthStart : validation.TestingPeriod.StartDate,
                monthEnd < validation.TestingPeriod.EndDate ? monthEnd : validation.TestingPeriod.EndDate);

            var simulationCount = CountRecordsInRange(
                monthStart > validation.SimulationPeriod.StartDate ? monthStart : validation.SimulationPeriod.StartDate,
                monthEnd < validation.SimulationPeriod.EndDate ? monthEnd : validation.SimulationPeriod.EndDate);

            if (trainingCount > 0)
                breakdown.Add(new MonthlyRecordCount { Month = month, Count = trainingCount, Period = "Training" });
            if (testingCount > 0)
                breakdown.Add(new MonthlyRecordCount { Month = month, Count = testingCount, Period = "Testing" });
            if (simulationCount > 0)
                breakdown.Add(new MonthlyRecordCount { Month = month, Count = simulationCount, Period = "Simulation" });
        }

        return breakdown;
    }
}
