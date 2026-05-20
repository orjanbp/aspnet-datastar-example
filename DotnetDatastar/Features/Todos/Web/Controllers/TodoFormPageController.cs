using DotnetDatastar.Features.Todos.Web.Models;
using DotnetDatastar.Features.Todos.Web.Services;
using Microsoft.AspNetCore.Mvc;

namespace DotnetDatastar.Features.Todos.Web.Controllers;

[Controller]
public class TodoFormPageController : Controller
{
    private readonly ITodoPageService _todoPageService;

    public TodoFormPageController(ITodoPageService todoPageService)
    {
        _todoPageService = todoPageService ?? throw new ArgumentNullException(nameof(todoPageService));
    }

    [HttpPost("/todo-form/create")]
    public async Task<IActionResult> CreateTodoFromFormAndRedirect([FromForm] TodoCreateInput input)
    {
        await _todoPageService.CreateTodoAsync(input);
        return Redirect("/todo-form");
    }

    [HttpPost("/todo-form/complete/{id:long}")]
    public async Task<IActionResult> SetTodoCompletedFromFormAndRedirect(long id)
    {
        if (TryParseCompletedFromForm(Request.Form["completed"], out var completed))
        {
            await _todoPageService.SetTodoCompletedAsync(id, completed);
        }

        return Redirect("/todo-form");
    }

    [HttpPost("/todo-form/delete/{id:long}")]
    public async Task<IActionResult> DeleteTodoFromFormAndRedirect(long id)
    {
        await _todoPageService.DeleteTodoAsync(id);
        return Redirect("/todo-form");
    }

    private static bool TryParseCompletedFromForm(Microsoft.Extensions.Primitives.StringValues values, out bool completed)
    {
        var raw = values.Count > 0 ? values[^1] : null;
        if (bool.TryParse(raw, out completed))
        {
            return true;
        }

        completed = false;
        return false;
    }
}
