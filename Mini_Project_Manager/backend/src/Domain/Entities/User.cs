using System.ComponentModel.DataAnnotations;

namespace Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MinLength(3), MaxLength(100)]
    public string UserName { get; set; } = default!;

    // Hash+salt rather than raw passwords (demo stores hash only)
    [Required] public string PasswordHash { get; set; } = default!;

    public ICollection<Project> Projects { get; set; } = new List<Project>();
}
