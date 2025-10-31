using Application.DTOs;
using Application.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _db;
    public ProjectService(AppDbContext db) { _db = db; }

    public async Task<List<ProjectSummaryDto>> GetProjectsAsync(Guid ownerId) =>
        await _db.Projects.Where(p => p.OwnerId == ownerId)
            .OrderByDescending(p => p.CreatedAtUtc)
            .Select(p => new ProjectSummaryDto(p.Id, p.Title, p.Description, p.CreatedAtUtc))
            .ToListAsync();

    public async Task<ProjectDetailDto> GetProjectAsync(Guid ownerId, Guid projectId)
    {
        var proj = await _db.Projects
            .Include(p => p.Tasks)
            .Where(p => p.OwnerId == ownerId && p.Id == projectId)
            .SingleOrDefaultAsync() ?? throw new KeyNotFoundException("Project not found");

        return new ProjectDetailDto(
            proj.Id, proj.Title, proj.Description, proj.CreatedAtUtc,
            proj.Tasks.OrderBy(t => t.IsCompleted).ThenBy(t => t.DueDate)
                .Select(t => new TaskSummaryDto(t.Id, t.Title, t.DueDate, t.IsCompleted)).ToList());
    }

    public async Task<ProjectSummaryDto> CreateProjectAsync(Guid ownerId, ProjectCreateDto dto)
    {
        var p = new Domain.Entities.Project
        {
            Title = dto.Title,
            Description = dto.Description,
            OwnerId = ownerId
        };
        _db.Projects.Add(p);
        await _db.SaveChangesAsync();
        return new ProjectSummaryDto(p.Id, p.Title, p.Description, p.CreatedAtUtc);
    }

    public async Task DeleteProjectAsync(Guid ownerId, Guid projectId)
    {
        var p = await _db.Projects.SingleOrDefaultAsync(x => x.Id == projectId && x.OwnerId == ownerId)
                ?? throw new KeyNotFoundException("Project not found");
        _db.Remove(p);
        await _db.SaveChangesAsync();
    }
}
