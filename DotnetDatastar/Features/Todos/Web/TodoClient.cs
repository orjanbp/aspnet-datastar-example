using DotnetDatastar.Features.Todos.Api;
using System.Net.Http.Json;

namespace DotnetDatastar.Features.Todos.Web;

public class TodoItem
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public interface ITodoClient
{
    Task<List<TodoItem>> GetTodosAsync();

    Task<TodoItem?> CreateTodoAsync(string name);

    Task<bool> DeleteTodoAsync(long id);
}

public class TodoClient : ITodoClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<TodoClient> _logger;

    public TodoClient(HttpClient httpClient, ILogger<TodoClient> logger)
    {
        _httpClient = httpClient ?? throw new ArgumentNullException(nameof(httpClient));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    public async Task<List<TodoItem>> GetTodosAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync("/api/todo");
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning($"Failed to fetch todos: {response.StatusCode}");
                return [];
            }

            var dtos = await response.Content.ReadFromJsonAsync<List<TodoDto>>();
            if (dtos is null)
            {
                return [];
            }

            return dtos
                .Where(dto => !string.IsNullOrEmpty(dto.Name))
                .Select(dto => new TodoItem { Id = dto.Id, Name = dto.Name })
                .ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching todos");
            return [];
        }
    }

    public async Task<TodoItem?> CreateTodoAsync(string name)
    {
        try
        {
            var request = new CreateTodoRequest { Name = name };
            var response = await _httpClient.PostAsJsonAsync("/api/todo", request);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning($"Failed to create todo: {response.StatusCode}");
                return null;
            }

            var dto = await response.Content.ReadFromJsonAsync<TodoDto>();
            if (dto is null)
            {
                return null;
            }

            return new TodoItem { Id = dto.Id, Name = dto.Name };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating todo");
            return null;
        }
    }

    public async Task<bool> DeleteTodoAsync(long id)
    {
        try
        {
            var response = await _httpClient.DeleteAsync($"/api/todo/{id}");
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error deleting todo {id}");
            return false;
        }
    }
}
