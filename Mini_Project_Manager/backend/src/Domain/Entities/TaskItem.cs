using System.ComponentModel.DataAnnotations;

namespace Domain.Entities;

public class TaskItem
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MinLength(1), MaxLength(200)]
    public string Title { get; set; } = default!;

    public DateTime? DueDate { get; set; }
    public bool IsCompleted { get; set; }

    [Required] public Guid ProjectId { get; set; }
    public Project Project { get; set; } = default!;
}
