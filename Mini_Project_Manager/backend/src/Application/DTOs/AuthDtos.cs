namespace Application.DTOs;

// Auth
public record RegisterRequest(string UserName, string Password);
public record LoginRequest(string UserName, string Password);
public record AuthResponse(string Token, string UserName);