using System.ComponentModel.DataAnnotations;

namespace DotnetDatastar.Features.Todos.Domain;

public class Todo
{
    public long Id { get; set; }

    [MaxLength(280)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;

    public DateOnly? DueDate { get; set; }

    [Range(1, 4)]
    public int Priority { get; set; } = 4;

    public bool IsDone { get; set; }
}
