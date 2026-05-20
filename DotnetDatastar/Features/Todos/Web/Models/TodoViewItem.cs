namespace DotnetDatastar.Features.Todos.Web.Models;

public class TodoViewItem
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    public int Priority { get; set; } = 4;
    public bool Completed { get; set; }
}
