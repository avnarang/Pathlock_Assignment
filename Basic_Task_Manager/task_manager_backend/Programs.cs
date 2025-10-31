using Microsoft.OpenApi.Models;
using TaskManager.Api.DTOs;
using TaskManager.Api.Repositories;
using TaskManager.Api.Services;
using TaskManager.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// DI
builder.Services.AddSingleton<ITaskRepository, InMemoryTaskRepository>();
builder.Services.AddSingleton<TaskService>();

// ✅ Register CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("Dev", p => p
        .AllowAnyHeader()
        .AllowAnyMethod()
        .WithOrigins("http://localhost:5173")); 
});

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Task Manager API", Version = "v1" });
});

var app = builder.Build();

// Swagger UI
app.UseSwagger();
app.UseSwaggerUI();

// Root -> Swagger
app.MapGet("/", () => Results.Redirect("/swagger"));

// Apply the named CORS policy before endpoints
app.UseCors("Dev");

var group = app.MapGroup("/api/tasks");

// GET all
group.MapGet("/", (TaskService svc) => Results.Ok(svc.List()));

// GET by id
group.MapGet("/{id:guid}", (Guid id, TaskService svc) =>
{
    var item = svc.Get(id);
    return item is null ? Results.NotFound() : Results.Ok(item);
});

// POST create
group.MapPost("/", (CreateTaskDto dto, TaskService svc) =>
{
    try
    {
        var created = svc.Create(dto);
        return Results.Created($"/api/tasks/{created.Id}", created);
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(new { error = ex.Message });
    }
});

// PUT update
group.MapPut("/{id:guid}", (Guid id, UpdateTaskDto dto, TaskService svc) =>
{
    try
    {
        var updated = svc.Update(id, dto);
        return updated is null ? Results.NotFound() : Results.Ok(updated);
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(new { error = ex.Message });
    }
});

// PATCH toggle completion
group.MapPatch("/{id:guid}/toggle", (Guid id, TaskService svc) =>
{
    var toggled = svc.Toggle(id);
    return toggled is null ? Results.NotFound() : Results.Ok(toggled);
});

// DELETE
group.MapDelete("/{id:guid}", (Guid id, TaskService svc) =>
{
    var ok = svc.Delete(id);
    return ok ? Results.NoContent() : Results.NotFound();
});

app.Run();

