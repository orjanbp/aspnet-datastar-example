using DotnetDatastar.Features.Todos.Web.Models;
using DotnetDatastar.Features.Todos.Web.Services;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace DotnetDatastar.Pages;

public class TodoDatastarModel(
    ITodoPageService todoPageService
) : PageModel
{
    private readonly ITodoPageService _todoPageService = todoPageService ?? throw new ArgumentNullException(nameof(todoPageService));

    public TodoPageViewModel TodoPage { get; private set; } = new TodoPageViewModel
    {
        IncompleteTodos = [],
        CompletedTodos = [],
        TodayDate = string.Empty
    };

    public FormPageHeaderViewModel FormPageHeader { get; private set; } = new FormPageHeaderViewModel
    {
        ActiveButton = FormModeButton.DatastarMode
    };

    public async Task OnGetAsync()
    {
        TodoPage = await _todoPageService.GetPageViewModelAsync();
        FormPageHeader = new FormPageHeaderViewModel
        {
            ActiveButton = FormModeButton.DatastarMode
        };
    }
}
