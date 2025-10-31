using Application.DTOs;

namespace Application.Interfaces;

public interface ITaskService
{
    Task<List<TaskSummaryDto>> GetTasksAsync(Guid ownerId, Guid projectId);
    Task<TaskSummaryDto> AddTaskAsync(Guid ownerId, Guid projectId, TaskCreateDto dto);
    Task<TaskSummaryDto> UpdateTaskAsync(Guid ownerId, Guid projectId, Guid taskId, TaskUpdateDto dto);
    Task ToggleAsync(Guid ownerId, Guid projectId, Guid taskId);
    Task DeleteAsync(Guid ownerId, Guid projectId, Guid taskId);
}