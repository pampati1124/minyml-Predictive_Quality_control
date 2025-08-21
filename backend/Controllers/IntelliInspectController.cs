using Microsoft.AspNetCore.Mvc;
using IntelliInspect.API.Models;
using IntelliInspect.API.Services;
using Microsoft.AspNetCore.Http;

namespace IntelliInspect.API.Controllers;

[ApiController]
[Route("api")]
public class IntelliInspectController : ControllerBase
{
    private readonly DatasetService _datasetService;
    private readonly MLServiceClient _mlServiceClient;
    private readonly ILogger<IntelliInspectController> _logger;

    public IntelliInspectController(DatasetService datasetService, MLServiceClient mlServiceClient, ILogger<IntelliInspectController> logger)
    {
        _datasetService = datasetService;
        _mlServiceClient = mlServiceClient;
        _logger = logger;
    }

    [HttpGet("available-datasets")]
    public ActionResult<List<AvailableDataset>> GetAvailableDatasets()
    {
        try
        {
            var datasets = _datasetService.GetAvailableDatasets();
            return Ok(datasets);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting available datasets");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("upload-dataset")]
    public async Task<ActionResult<DatasetMetadata>> UploadDataset(IFormFile file)
    {
        try
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

            if (!file.FileName.EndsWith(".csv", StringComparison.OrdinalIgnoreCase))
                return BadRequest("Only CSV files are allowed");

            // Process the uploaded file
            var metadata = await _datasetService.ProcessDatasetAsync(file);
            return Ok(metadata);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading dataset");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("load-dataset")]
    public async Task<ActionResult<DatasetMetadata>> LoadDataset([FromBody] LoadDatasetRequest request)
    {
        try
        {
            if (string.IsNullOrEmpty(request.FileName))
                return BadRequest("FileName is required");

            var metadata = await _datasetService.LoadDatasetAsync(request.FileName);
            return Ok(metadata);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading dataset {FileName}", request.FileName);
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("validate-date-ranges")]
    public ActionResult<DateRangeValidationResult> ValidateDateRanges([FromBody] DateRangeValidation validation)
    {
        try
        {
            var result = _datasetService.ValidateDateRanges(validation);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error validating date ranges");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("train-model")]
    public async Task<ActionResult<object>> TrainModel([FromBody] TrainingRequest request)
    {
        try
        {
            var result = await _mlServiceClient.TrainModelAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error training model");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("start-simulation")]
    public async Task<ActionResult<object>> StartSimulation([FromBody] SimulationRequest request)
    {
        try
        {
            var result = await _mlServiceClient.StartSimulationAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error starting simulation");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("stop-simulation")]
    public async Task<ActionResult<object>> StopSimulation()
    {
        try
        {
            var result = await _mlServiceClient.StopSimulationAsync();
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error stopping simulation");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpGet("simulation-status")]
    public async Task<ActionResult<object>> GetSimulationStatus()
    {
        try
        {
            var result = await _mlServiceClient.GetSimulationStatusAsync();
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting simulation status");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpGet("health")]
    public ActionResult<string> Health()
    {
        return Ok("Healthy");
    }
}

public class LoadDatasetRequest
{
    public string FileName { get; set; } = string.Empty;
}
