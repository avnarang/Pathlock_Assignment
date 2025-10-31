// using Application.DTOs;
// using Application.Interfaces;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using System.Security.Claims;

// namespace Api.Controllers;

// [Authorize]
// [ApiController]
// [Route("api/v1/projects")]
// public class ProjectsController : ControllerBase
// {
//     private readonly IProjectService _svc;
//     private readonly IAuthService _auth;

//     public ProjectsController(IProjectService svc, IAuthService auth) { _svc = svc; _auth = auth; }

//     private async Task<Guid> CurrentUserId() =>
//         await _auth.GetUserIdByNameAsync(User.FindFirstValue(ClaimTypes.Name) ??
//                                          User.FindFirstValue("unique_name")!);

//     [HttpGet]
//     public async Task<List<ProjectSummaryDto>> All() => await _svc.GetProjectsAsync(await CurrentUserId());

//     [HttpGet("{id:guid}")]
//     public async Task<ProjectDetailDto> One(Guid id) => await _svc.GetProjectAsync(await CurrentUserId(), id);

//     [HttpPost]
//     public async Task<ProjectSummaryDto> Create(ProjectCreateDto dto) =>
//         await _svc.CreateProjectAsync(await CurrentUserId(), dto);

//     [HttpDelete("{id:guid}")]
//     public async Task<IActionResult> Delete(Guid id)
//     {
//         await _svc.DeleteProjectAsync(await CurrentUserId(), id);
//         return NoContent();
//     }
// }
// Api/Controllers/ProjectsController.cs
using System.Security.Claims;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")] // => /api/v1/projects
[Produces("application/json")]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _svc;
    private readonly IAuthService _auth;

    public ProjectsController(IProjectService svc, IAuthService auth)
    {
        _svc = svc;
        _auth = auth;
    }

    // Resolve the current user's Guid.
    // Prefer a Guid in JWT (sub / nameidentifier). Fallback to username -> lookup.
    private async Task<Guid> ResolveUserIdAsync()
    {
        // common JWT claim types for user id
        var idClaim =
            User.FindFirstValue(ClaimTypes.NameIdentifier) ?? // "sub" in many tokens
            User.FindFirstValue("sub");

        if (!string.IsNullOrWhiteSpace(idClaim) && Guid.TryParse(idClaim, out var asGuid))
            return asGuid;

        // fallback to a name-based lookup if token doesn't carry a Guid id
        var name =
            User.Identity?.Name ??
            User.FindFirstValue(ClaimTypes.Name) ??
            User.FindFirstValue("unique_name") ??
            User.FindFirstValue("name");

        if (string.IsNullOrWhiteSpace(name))
            throw new UnauthorizedAccessException("Unable to resolve current user from token.");

        return await _auth.GetUserIdByNameAsync(name);
    }

    // GET /api/v1/projects
    [HttpGet]
    [ProducesResponseType(typeof(List<ProjectSummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<ProjectSummaryDto>>> All()
    {
        var userId = await ResolveUserIdAsync();
        var list = await _svc.GetProjectsAsync(userId);
        return Ok(list);
    }

    // GET /api/v1/projects/{id}
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ProjectDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProjectDetailDto>> One(Guid id)
    {
        var userId = await ResolveUserIdAsync();
        var proj = await _svc.GetProjectAsync(userId, id);
        // If your service throws on not-found, your ExceptionMiddleware will handle it.
        // If it returns null instead, uncomment the NotFound gate:
        // if (proj is null) return NotFound();
        return Ok(proj);
    }

    // POST /api/v1/projects
    [HttpPost]
    [ProducesResponseType(typeof(ProjectSummaryDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ProjectSummaryDto>> Create([FromBody] ProjectCreateDto dto)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        var userId = await ResolveUserIdAsync();
        var created = await _svc.CreateProjectAsync(userId, dto);

        return CreatedAtAction(nameof(One), new { id = created.Id }, created);
    }

    // DELETE /api/v1/projects/{id}
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = await ResolveUserIdAsync();
        await _svc.DeleteProjectAsync(userId, id);
        // If your service returns false on missing, you can gate NotFound() here.
        return NoContent();
    }
}
