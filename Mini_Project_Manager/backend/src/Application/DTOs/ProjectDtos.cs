namespace Application.DTOs;

// Projects
public record ProjectCreateDto(string Title, string? Description);
public record ProjectSummaryDto(Guid Id, string Title, string? Description, DateTime CreatedAtUtc);
public record ProjectDetailDto(Guid Id, string Title, string? Description, DateTime CreatedAtUtc,
    List<TaskSummaryDto> Tasks);