using DotnetDatastar.Features.Todos.Web.Models;
using DotnetDatastar.Features.Todos.Web.Services;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace DotnetDatastar.Pages;

public class TodoDatastarModel : PageModel
{
    private readonly ITodoPageService _todoPageService;

    public TodoPageViewModel TodoPage { get; private set; } = new TodoPageViewModel
    {
        IncompleteTodos = [],
        CompletedTodos = [],
        TodayDate = string.Empty
    };

    public TodoDatastarModel(ITodoPageService todoPageService)
    {
        _todoPageService = todoPageService ?? throw new ArgumentNullException(nameof(todoPageService));
    }

    public async Task OnGetAsync()
    {
        TodoPage = await _todoPageService.GetPageViewModelAsync();
    }
}
