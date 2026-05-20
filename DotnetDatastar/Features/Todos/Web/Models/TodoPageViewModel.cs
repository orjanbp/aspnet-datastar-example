namespace DotnetDatastar.Features.Todos.Web.Models;

public class TodoPageViewModel
{
    public required IReadOnlyList<TodoViewItem> IncompleteTodos { get; init; }
    public required IReadOnlyList<TodoViewItem> CompletedTodos { get; init; }
    public required string TodayDate { get; init; }
}
