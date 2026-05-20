namespace DotnetDatastar.Features.Todos.Api;

public class TodoDto
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    public int Priority { get; set; } = 4;
    public bool Completed { get; set; }
}

public class CreateTodoRequest
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    public int Priority { get; set; } = 4;
}

public class UpdateTodoRequest
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    public int Priority { get; set; } = 4;
}

public class SetCompletedTodoRequest
{
    public bool Completed { get; set; }
}
