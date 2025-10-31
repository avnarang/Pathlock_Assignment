// using Application.DTOs;
// using Application.Interfaces;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using System.Security.Claims;

// namespace Api.Controllers;

// [Authorize]
// [ApiController]
// [Route("api/v1/projects/{projectId:guid}/tasks")]
// public class TasksController : ControllerBase
// {
//     private readonly ITaskService _svc;
//     private readonly IAuthService _auth;

//     public TasksController(ITaskService svc, IAuthService auth) { _svc = svc; _auth = auth; }

//     private async Task<Guid> CurrentUserId() =>
//         await _auth.GetUserIdByNameAsync(User.FindFirstValue(ClaimTypes.Name) ??
//                                          User.FindFirstValue("unique_name")!);

//     [HttpGet]
//     public async Task<List<TaskSummaryDto>> All(Guid projectId) =>
//         await _svc.GetTasksAsync(await CurrentUserId(), projectId);

//     [HttpPost]
//     public async Task<TaskSummaryDto> Create(Guid projectId, TaskCreateDto dto) =>
//         await _svc.AddTaskAsync(await CurrentUserId(), projectId, dto);

//     [HttpPut("{taskId:guid}")]
//     public async Task<TaskSummaryDto> Update(Guid projectId, Guid taskId, TaskUpdateDto dto) =>
//         await _svc.UpdateTaskAsync(await CurrentUserId(), projectId, taskId, dto);

//     [HttpPatch("{taskId:guid}/toggle")]
//     public async Task<IActionResult> Toggle(Guid projectId, Guid taskId)
//     {
//         await _svc.ToggleAsync(await CurrentUserId(), projectId, taskId);
//         return NoContent();
//     }

//     [HttpDelete("{taskId:guid}")]
//     public async Task<IActionResult> Delete(Guid projectId, Guid taskId)
//     {
//         await _svc.DeleteAsync(await CurrentUserId(), projectId, taskId);
//         return NoContent();
//     }
// }
// Api/Controllers/TasksController.cs
using System.Security.Claims;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/projects/{projectId:guid}/tasks")]
[Produces("application/json")]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class TasksController : ControllerBase
{
    private readonly ITaskService _svc;
    private readonly IAuthService _auth;

    public TasksController(ITaskService svc, IAuthService auth)
    {
        _svc = svc;
        _auth = auth;
    }

    // Resolve the current user's Guid from JWT.
    // Prefer a Guid id claim; fall back to username -> lookup.
    private async Task<Guid> ResolveUserIdAsync()
    {
        var idClaim =
            User.FindFirstValue(ClaimTypes.NameIdentifier) ??
            User.FindFirstValue("sub"); // common JWT subject claim

        if (!string.IsNullOrWhiteSpace(idClaim) && Guid.TryParse(idClaim, out var asGuid))
            return asGuid;

        var name =
            User.Identity?.Name ??
            User.FindFirstValue(ClaimTypes.Name) ??
            User.FindFirstValue("unique_name") ??
            User.FindFirstValue("name");

        if (string.IsNullOrWhiteSpace(name))
            throw new UnauthorizedAccessException("Unable to resolve current user from token.");

        return await _auth.GetUserIdByNameAsync(name);
    }

    // GET /api/v1/projects/{projectId}/tasks
    [HttpGet]
    [ProducesResponseType(typeof(List<TaskSummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<TaskSummaryDto>>> All(Guid projectId)
    {
        var userId = await ResolveUserIdAsync();
        var items = await _svc.GetTasksAsync(userId, projectId);
        return Ok(items);
    }

    // POST /api/v1/projects/{projectId}/tasks
    [HttpPost]
    [ProducesResponseType(typeof(TaskSummaryDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<TaskSummaryDto>> Create(Guid projectId, [FromBody] TaskCreateDto dto)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        var userId = await ResolveUserIdAsync();
        var created = await _svc.AddTaskAsync(userId, projectId, dto);

        // Return 201 with a sensible Location
        return Created($"/api/v1/projects/{projectId}/tasks/{created.Id}", created);
    }

    // PUT /api/v1/projects/{projectId}/tasks/{taskId}
    [HttpPut("{taskId:guid}")]
    [ProducesResponseType(typeof(TaskSummaryDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskSummaryDto>> Update(Guid projectId, Guid taskId, [FromBody] TaskUpdateDto dto)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        var userId = await ResolveUserIdAsync();
        var updated = await _svc.UpdateTaskAsync(userId, projectId, taskId, dto);
        return Ok(updated);
    }

    // PATCH /api/v1/projects/{projectId}/tasks/{taskId}/toggle
    [HttpPatch("{taskId:guid}/toggle")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Toggle(Guid projectId, Guid taskId)
    {
        var userId = await ResolveUserIdAsync();
        await _svc.ToggleAsync(userId, projectId, taskId);
        return NoContent();
    }

    // DELETE /api/v1/projects/{projectId}/tasks/{taskId}
    [HttpDelete("{taskId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid projectId, Guid taskId)
    {
        var userId = await ResolveUserIdAsync();
        await _svc.DeleteAsync(userId, projectId, taskId);
        return NoContent();
    }
}
