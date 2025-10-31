using System.ComponentModel.DataAnnotations;

namespace Domain.Entities;

public class Project
{
    public Guid Id { get; set; } = Guid.NewGuid();
    [Required, MinLength(3), MaxLength(100)]
    public string Title { get; set; } = default!;
    [MaxLength(500)]
    public string? Description { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    [Required] public Guid OwnerId { get; set; }
    public User Owner { get; set; } = default!;
    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
