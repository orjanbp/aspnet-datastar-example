namespace DotnetDatastar.Features.Todos.Api;

public class TodoDto
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class CreateTodoRequest
{
    public string Name { get; set; } = string.Empty;
}

public class UpdateTodoRequest
{
    public string Name { get; set; } = string.Empty;
}
