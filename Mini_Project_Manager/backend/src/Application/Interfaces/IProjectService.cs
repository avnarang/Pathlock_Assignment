using Application.DTOs;

namespace Application.Interfaces;

public interface IProjectService
{
    Task<List<ProjectSummaryDto>> GetProjectsAsync(Guid ownerId);
    Task<ProjectDetailDto> GetProjectAsync(Guid ownerId, Guid projectId);
    Task<ProjectSummaryDto> CreateProjectAsync(Guid ownerId, ProjectCreateDto dto);
    Task DeleteProjectAsync(Guid ownerId, Guid projectId);
}