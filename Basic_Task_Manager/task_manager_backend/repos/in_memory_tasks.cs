using TaskManager.Api.Models;

namespace TaskManager.Api.Repositories;

public interface ITaskRepository
{
    IEnumerable<TaskItem> GetAll();
    TaskItem? Get(Guid id);
    TaskItem Add(TaskItem task);
    TaskItem? Update(TaskItem task);
    bool Delete(Guid id);
}

public class InMemoryTaskRepository : ITaskRepository
{
    // thread-safe enough for demo via lock
    private readonly List<TaskItem> _tasks = new();

    public IEnumerable<TaskItem> GetAll()
    {
        lock (_tasks) return _tasks.OrderByDescending(t => t.CreatedAt).ToList();
    }

    public TaskItem? Get(Guid id)
    {
        lock (_tasks) return _tasks.FirstOrDefault(t => t.Id == id);
    }

    public TaskItem Add(TaskItem task)
    {
        lock (_tasks) _tasks.Add(task);
        return task;
    }

    public TaskItem? Update(TaskItem task)
    {
        lock (_tasks)
        {
            var idx = _tasks.FindIndex(t => t.Id == task.Id);
            if (idx == -1) return null;
            _tasks[idx] = task;
            return task;
        }
    }

    public bool Delete(Guid id)
    {
        lock (_tasks)
        {
            var existing = _tasks.FirstOrDefault(t => t.Id == id);
            return existing != null && _tasks.Remove(existing);
        }
    }
}
