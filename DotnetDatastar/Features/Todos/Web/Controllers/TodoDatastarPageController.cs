using DotnetDatastar.Features.Todos.Web.Models;
using DotnetDatastar.Features.Todos.Web.Services;
using Microsoft.AspNetCore.Mvc;

namespace DotnetDatastar.Features.Todos.Web.Controllers;

[Controller]
public class TodoDatastarPageController : Controller
{
    private readonly ITodoPageService _todoPageService;

    public TodoDatastarPageController(ITodoPageService todoPageService)
    {
        _todoPageService = todoPageService ?? throw new ArgumentNullException(nameof(todoPageService));
    }

    [HttpPost("/todo-datastar/create")]
    public async Task<IActionResult> CreateTodoFromDatastarSignals([FromBody] TodoCreateInput input)
    {
        await _todoPageService.CreateTodoAsync(input);
        return await RenderItemGroupsPatchAsync();
    }

    [HttpPatch("/todo-datastar/complete/{id:long}/{completed}")]
    public async Task<IActionResult> SetTodoCompletedFromDatastarSignals(long id, string completed)
    {
        if (bool.TryParse(completed, out var completedValue))
        {
            await _todoPageService.SetTodoCompletedAsync(id, completedValue);
        }

        return await RenderItemGroupsPatchAsync();
    }

    [HttpDelete("/todo-datastar/delete/{id:long}")]
    public async Task<IActionResult> DeleteTodoFromDatastarSignals(long id)
    {
        await _todoPageService.DeleteTodoAsync(id);
        return await RenderItemGroupsPatchAsync();
    }

    private async Task<IActionResult> RenderItemGroupsPatchAsync()
    {
        var model = await _todoPageService.GetPageViewModelAsync();
        Response.ContentType = "text/html";
        return PartialView("~/Shared/Components/Datastar/_TodoDatastarItemGroups.cshtml", model);
    }
}
