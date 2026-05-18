using DotnetDatastar.Features.Todos.Api;
using DotnetDatastar.Features.Todos.Web;
using DotnetDatastar.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<TodoDb>(opt => opt.UseInMemoryDatabase("TodoList"));
builder.Services.AddDatabaseDeveloperPageExceptionFilter();
builder.Services.AddRazorPages();
builder.Services.AddControllers();

builder.Services
    .AddHttpClient<ITodoClient, TodoClient>()
    .ConfigureHttpClient((serviceProvider, client) =>
    {
        client.BaseAddress = new Uri("http://localhost:5109");
    });

var app = builder.Build();

app.UseExceptionHandler(exceptionHandlerApp =>
{
    exceptionHandlerApp.Run(async context =>
    {
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;

        var exceptionHandlerPathFeature = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerPathFeature>();
        var exception = exceptionHandlerPathFeature?.Error;

        var response = new { message = exception?.Message ?? "Internal Server Error" };
        await context.Response.WriteAsJsonAsync(response);
    });
});

app.MapRazorPages();
app.MapControllers();
app.MapApiTodoEndpoints();

app.Run();
