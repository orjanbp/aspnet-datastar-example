using DotnetDatastar.Features.Todos.Domain;
using DotnetDatastar.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace DotnetDatastar.Features.Todos.Api;

public static class ApiTodoEndpoints
{
    public static RouteGroupBuilder MapApiTodoEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/todo");

        group.MapGet("/", GetAllTodosAsync)
            .WithName("GetAllTodos");

        group.MapGet("/{id}", GetTodoAsync)
            .WithName("GetTodo");

        group.MapPost("/", CreateTodoAsync)
            .WithName("CreateTodo")
            .Accepts<CreateTodoRequest>("application/json")
            .Produces<TodoDto>(StatusCodes.Status201Created)
            .Produces<ErrorResponse>(StatusCodes.Status400BadRequest);

        group.MapPut("/{id}", UpdateTodoAsync)
            .WithName("UpdateTodo")
            .Accepts<UpdateTodoRequest>("application/json")
            .Produces<TodoDto>()
            .Produces<ErrorResponse>(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound);

        group.MapDelete("/{id}", DeleteTodoAsync)
            .WithName("DeleteTodo")
            .Produces<TodoDto>()
            .Produces(StatusCodes.Status404NotFound);

        group.MapPatch("/{id}/completed", SetTodoCompletedAsync)
            .WithName("SetTodoCompleted")
            .Accepts<SetCompletedTodoRequest>("application/json")
            .Produces<TodoDto>()
            .Produces(StatusCodes.Status404NotFound);

        return group;
    }

    private static async Task<IResult> GetAllTodosAsync(TodoDb db)
    {
        var todos = await db.Todos.ToListAsync();
        var dtos = todos.Select(MapToDto).ToList();
        return Results.Ok(dtos);
    }

    private static async Task<IResult> GetTodoAsync(long id, TodoDb db)
    {
        var todo = await db.Todos.FirstOrDefaultAsync(t => t.Id == id);
        if (todo is null)
        {
            return Results.NotFound();
        }

        return Results.Ok(MapToDto(todo));
    }

    private static async Task<IResult> CreateTodoAsync(CreateTodoRequest request, TodoDb db)
    {
        var name = request.Name?.Trim();
        var description = request.Description?.Trim() ?? string.Empty;
        var dueDateText = request.DueDate?.Trim() ?? string.Empty;

        if (string.IsNullOrEmpty(name))
        {
            var error = new ErrorResponse { Message = "TodoItem name is required" };
            return Results.BadRequest(error);
        }

        if (request.Priority is < 1 or > 4)
        {
            var error = new ErrorResponse { Message = "TodoItem priority must be between 1 and 4" };
            return Results.BadRequest(error);
        }

        if (!TryParseDueDate(dueDateText, out var dueDate))
        {
            var error = new ErrorResponse { Message = "TodoItem dueDate must be a valid date" };
            return Results.BadRequest(error);
        }

        var id = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        var todo = new Todo
        {
            Id = id,
            Title = name,
            Description = description,
            DueDate = dueDate,
            Priority = request.Priority,
            IsDone = false
        };

        db.Todos.Add(todo);
        await db.SaveChangesAsync();

        return Results.Created($"/api/todo/{todo.Id}", MapToDto(todo));
    }

    private static async Task<IResult> UpdateTodoAsync(long id, UpdateTodoRequest request, TodoDb db)
    {
        var name = request.Name?.Trim();
        var description = request.Description?.Trim() ?? string.Empty;
        var dueDateText = request.DueDate?.Trim() ?? string.Empty;

        if (string.IsNullOrEmpty(name))
        {
            var error = new ErrorResponse { Message = "TodoItem name is required" };
            return Results.BadRequest(error);
        }

        if (request.Priority is < 1 or > 4)
        {
            var error = new ErrorResponse { Message = "TodoItem priority must be between 1 and 4" };
            return Results.BadRequest(error);
        }

        if (!TryParseDueDate(dueDateText, out var dueDate))
        {
            var error = new ErrorResponse { Message = "TodoItem dueDate must be a valid date" };
            return Results.BadRequest(error);
        }

        var todo = await db.Todos.FirstOrDefaultAsync(t => t.Id == id);
        if (todo is null)
        {
            return Results.NotFound();
        }

        todo.Title = name;
        todo.Description = description;
        todo.DueDate = dueDate;
        todo.Priority = request.Priority;
        await db.SaveChangesAsync();

        return Results.Ok(MapToDto(todo));
    }

    private static async Task<IResult> DeleteTodoAsync(long id, TodoDb db)
    {
        var todo = await db.Todos.FirstOrDefaultAsync(t => t.Id == id);
        if (todo is null)
        {
            return Results.NotFound();
        }

        db.Todos.Remove(todo);
        await db.SaveChangesAsync();

        return Results.Ok(MapToDto(todo));
    }

    private static async Task<IResult> SetTodoCompletedAsync(long id, SetCompletedTodoRequest request, TodoDb db)
    {
        var todo = await db.Todos.FirstOrDefaultAsync(t => t.Id == id);
        if (todo is null)
        {
            return Results.NotFound();
        }

        todo.IsDone = request.Completed;
        await db.SaveChangesAsync();

        return Results.Ok(MapToDto(todo));
    }

    private static TodoDto MapToDto(Todo todo) => new TodoDto
    {
        Id = todo.Id,
        Name = todo.Title,
        Description = todo.Description,
        DueDate = todo.DueDate?.ToString("yyyy-MM-dd") ?? string.Empty,
        Priority = todo.Priority,
        Completed = todo.IsDone
    };

    private static bool TryParseDueDate(string dueDate, out DateOnly? parsedDate)
    {
        if (string.IsNullOrWhiteSpace(dueDate))
        {
            parsedDate = null;
            return true;
        }

        if (DateOnly.TryParse(dueDate, out var date))
        {
            parsedDate = date;
            return true;
        }

        parsedDate = null;
        return false;
    }
}

public class ErrorResponse
{
    public string Message { get; set; } = string.Empty;
}
