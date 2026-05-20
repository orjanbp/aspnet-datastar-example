using DotnetDatastar.Features.Todos.Domain;
using DotnetDatastar.Features.Todos.Web.Models;
using DotnetDatastar.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace DotnetDatastar.Features.Todos.Web.Services;

public interface ITodoPageService
{
    Task<TodoPageViewModel> GetPageViewModelAsync();
    Task CreateTodoAsync(TodoCreateInput input);
    Task DeleteTodoAsync(long id);
    Task SetTodoCompletedAsync(long id, bool completed);
}

public class TodoPageService : ITodoPageService
{
    private readonly TodoDb _db;

    public TodoPageService(TodoDb db)
    {
        _db = db ?? throw new ArgumentNullException(nameof(db));
    }

    public async Task<TodoPageViewModel> GetPageViewModelAsync()
    {
        var todos = await _db.Todos
            .OrderByDescending(t => t.Id)
            .ToListAsync();

        var items = todos.Select(MapToViewItem).ToList();
        var todayDate = DateOnly.FromDateTime(DateTime.UtcNow).ToString("yyyy-MM-dd");

        return new TodoPageViewModel
        {
            IncompleteTodos = items.Where(t => !t.Completed).ToList(),
            CompletedTodos = items.Where(t => t.Completed).ToList(),
            TodayDate = todayDate
        };
    }

    public async Task CreateTodoAsync(TodoCreateInput input)
    {
        var name = input.Name.Trim();
        var description = input.Description.Trim();

        if (string.IsNullOrWhiteSpace(name))
        {
            return;
        }

        if (input.Priority is < 1 or > 4)
        {
            return;
        }

        if (!TryParseDueDate(input.DueDate, out var dueDate))
        {
            return;
        }

        var id = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        _db.Todos.Add(new Todo
        {
            Id = id,
            Title = name,
            Description = description,
            DueDate = dueDate,
            Priority = input.Priority,
            IsDone = false
        });

        await _db.SaveChangesAsync();
    }

    public async Task DeleteTodoAsync(long id)
    {
        var todo = await _db.Todos.FirstOrDefaultAsync(t => t.Id == id);
        if (todo is null)
        {
            return;
        }

        _db.Todos.Remove(todo);
        await _db.SaveChangesAsync();
    }

    public async Task SetTodoCompletedAsync(long id, bool completed)
    {
        var todo = await _db.Todos.FirstOrDefaultAsync(t => t.Id == id);
        if (todo is null)
        {
            return;
        }

        todo.IsDone = completed;
        await _db.SaveChangesAsync();
    }

    private static TodoViewItem MapToViewItem(Todo todo)
    {
        return new TodoViewItem
        {
            Id = todo.Id,
            Name = todo.Title,
            Description = todo.Description,
            DueDate = todo.DueDate?.ToString("yyyy-MM-dd") ?? string.Empty,
            Priority = todo.Priority,
            Completed = todo.IsDone
        };
    }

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
