using IntelliInspect.API.Models;
using System.Text;
using System.Text.Json;

namespace IntelliInspect.API.Services;

public class MLServiceClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<MLServiceClient> _logger;
    private readonly string _mlServiceUrl;

    public MLServiceClient(IConfiguration configuration, ILogger<MLServiceClient> logger)
    {
        _httpClient = new HttpClient();
        _logger = logger;
        _mlServiceUrl = configuration["ML_SERVICE_URL"] ?? "http://localhost:8000";
    }

    public async Task<object> TrainModelAsync(TrainingRequest request)
    {
        try
        {
            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync($"{_mlServiceUrl}/train-model", content);
            
            if (response.IsSuccessStatusCode)
            {
                var responseContent = await response.Content.ReadAsStringAsync();
                return JsonSerializer.Deserialize<object>(responseContent) ?? new { };
            }
            else
            {
                _logger.LogError("ML service training failed: {StatusCode}", response.StatusCode);
                throw new HttpRequestException($"ML service training failed: {response.StatusCode}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling ML service for training");
            throw;
        }
    }

    public async Task<object> StartSimulationAsync(SimulationRequest request)
    {
        try
        {
            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync($"{_mlServiceUrl}/start-simulation", content);
            
            if (response.IsSuccessStatusCode)
            {
                var responseContent = await response.Content.ReadAsStringAsync();
                return JsonSerializer.Deserialize<object>(responseContent) ?? new { };
            }
            else
            {
                _logger.LogError("ML service simulation failed: {StatusCode}", response.StatusCode);
                throw new HttpRequestException($"ML service simulation failed: {response.StatusCode}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling ML service for simulation");
            throw;
        }
    }

    public async Task<object> GetSimulationStatusAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync($"{_mlServiceUrl}/simulation-status");
            
            if (response.IsSuccessStatusCode)
            {
                var responseContent = await response.Content.ReadAsStringAsync();
                return JsonSerializer.Deserialize<object>(responseContent) ?? new { };
            }
            else
            {
                _logger.LogError("ML service status check failed: {StatusCode}", response.StatusCode);
                throw new HttpRequestException($"ML service status check failed: {response.StatusCode}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling ML service for status");
            throw;
        }
    }

    public async Task<object> StopSimulationAsync()
    {
        try
        {
            var response = await _httpClient.PostAsync($"{_mlServiceUrl}/stop-simulation", null);
            
            if (response.IsSuccessStatusCode)
            {
                var responseContent = await response.Content.ReadAsStringAsync();
                return JsonSerializer.Deserialize<object>(responseContent) ?? new { };
            }
            else
            {
                _logger.LogError("ML service stop simulation failed: {StatusCode}", response.StatusCode);
                throw new HttpRequestException($"ML service stop simulation failed: {response.StatusCode}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling ML service to stop simulation");
            throw;
        }
    }
}
