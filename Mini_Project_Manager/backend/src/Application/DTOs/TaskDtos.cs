namespace Application.DTOs;


// Tasks
public record TaskCreateDto(string Title, DateTime? DueDate);
public record TaskUpdateDto(string Title, DateTime? DueDate, bool IsCompleted);
public record TaskSummaryDto(Guid Id, string Title, DateTime? DueDate, bool IsCompleted);