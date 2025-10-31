using Application.DTOs;
using Application.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class TaskService : ITaskService
{
    private readonly AppDbContext _db;
    public TaskService(AppDbContext db) { _db = db; }

    private async Task<Guid> EnsureProjectOwned(Guid ownerId, Guid projectId)
    {
        var exists = await _db.Projects.AnyAsync(p => p.Id == projectId && p.OwnerId == ownerId);
        if (!exists) throw new KeyNotFoundException("Project not found");
        return projectId;
    }

    public async Task<List<TaskSummaryDto>> GetTasksAsync(Guid ownerId, Guid projectId)
    {
        await EnsureProjectOwned(ownerId, projectId);
        return await _db.Tasks.Where(t => t.ProjectId == projectId)
            .Select(t => new TaskSummaryDto(t.Id, t.Title, t.DueDate, t.IsCompleted)).ToListAsync();
    }

    public async Task<TaskSummaryDto> AddTaskAsync(Guid ownerId, Guid projectId, TaskCreateDto dto)
    {
        await EnsureProjectOwned(ownerId, projectId);
        var t = new Domain.Entities.TaskItem { ProjectId = projectId, Title = dto.Title, DueDate = dto.DueDate };
        _db.Tasks.Add(t);
        await _db.SaveChangesAsync();
        return new TaskSummaryDto(t.Id, t.Title, t.DueDate, t.IsCompleted);
    }

    public async Task<TaskSummaryDto> UpdateTaskAsync(Guid ownerId, Guid projectId, Guid taskId, TaskUpdateDto dto)
    {
        await EnsureProjectOwned(ownerId, projectId);
        var t = await _db.Tasks.SingleOrDefaultAsync(x => x.Id == taskId && x.ProjectId == projectId)
                ?? throw new KeyNotFoundException("Task not found");
        t.Title = dto.Title;
        t.DueDate = dto.DueDate;
        t.IsCompleted = dto.IsCompleted;
        await _db.SaveChangesAsync();
        return new TaskSummaryDto(t.Id, t.Title, t.DueDate, t.IsCompleted);
    }

    public async Task ToggleAsync(Guid ownerId, Guid projectId, Guid taskId)
    {
        await EnsureProjectOwned(ownerId, projectId);
        var t = await _db.Tasks.SingleOrDefaultAsync(x => x.Id == taskId && x.ProjectId == projectId)
                ?? throw new KeyNotFoundException("Task not found");
        t.IsCompleted = !t.IsCompleted;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid ownerId, Guid projectId, Guid taskId)
    {
        await EnsureProjectOwned(ownerId, projectId);
        var t = await _db.Tasks.SingleOrDefaultAsync(x => x.Id == taskId && x.ProjectId == projectId)
                ?? throw new KeyNotFoundException("Task not found");
        _db.Tasks.Remove(t);
        await _db.SaveChangesAsync();
    }
}
