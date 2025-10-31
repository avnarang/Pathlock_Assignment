using TaskManager.Api.DTOs;
using TaskManager.Api.Models;
using TaskManager.Api.Repositories;

namespace TaskManager.Api.Services;

public class TaskService
{
    private readonly ITaskRepository _repo;
    public TaskService(ITaskRepository repo) => _repo = repo;

    public IEnumerable<TaskItem> List() => _repo.GetAll();

    public TaskItem? Get(Guid id) => _repo.Get(id);

    public TaskItem Create(CreateTaskDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Description))
            throw new ArgumentException("Description is required.");
        return _repo.Add(new TaskItem { Description = dto.Description.Trim() });
    }

    public TaskItem? Update(Guid id, UpdateTaskDto dto)
    {
        var existing = _repo.Get(id);
        if (existing is null) return null;

        if (string.IsNullOrWhiteSpace(dto.Description))
            throw new ArgumentException("Description is required.");

        existing.Description = dto.Description.Trim();
        existing.IsCompleted = dto.IsCompleted;
        return _repo.Update(existing);
    }

    public TaskItem? Toggle(Guid id)
    {
        var existing = _repo.Get(id);
        if (existing is null) return null;

        existing.IsCompleted = !existing.IsCompleted;
        return _repo.Update(existing);
    }

    public bool Delete(Guid id) => _repo.Delete(id);
}
