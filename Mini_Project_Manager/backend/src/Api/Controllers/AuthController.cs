// using Application.DTOs;
// using Application.Interfaces;
// using Microsoft.AspNetCore.Mvc;

// namespace Api.Controllers;

// [ApiController]
// [Route("api/v1/auth")]
// public class AuthController : ControllerBase
// {
//     private readonly IAuthService _auth;
//     public AuthController(IAuthService auth) { _auth = auth; }

//     [HttpPost("register")]
//     public Task<AuthResponse> Register(RegisterRequest req) => _auth.RegisterAsync(req);

//     [HttpPost("login")]
//     public Task<AuthResponse> Login(LoginRequest req) => _auth.LoginAsync(req);

//     [HttpGet("me")]
//     public IActionResult Me()
//     {
//         var name = User?.Identity?.Name ?? User?.FindFirst("unique_name")?.Value;
//         return Ok(new { userName = name });
//     }
// }
// Api/Controllers/AuthController.cs
// Api/Controllers/AuthController.cs
using System.Security.Claims;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;

    public AuthController(IAuthService auth) => _auth = auth;

    /// <summary>Registers a new user and returns a JWT.</summary>
    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var result = await _auth.RegisterAsync(req);
        return Ok(result);
    }

    /// <summary>Logs in an existing user and returns a JWT.</summary>
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var result = await _auth.LoginAsync(req);
        return Ok(result);
    }

    /// <summary>Returns the currently authenticated user's name (requires Bearer token).</summary>
    [HttpGet("me")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Me()
    {
        var name =
            User.Identity?.Name ??
            User.FindFirstValue(ClaimTypes.Name) ??
            User.FindFirstValue("unique_name") ??
            User.FindFirstValue("name") ??
            "User";

        return Ok(new { userName = name });
    }
}
