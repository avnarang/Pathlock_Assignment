using System.Security.Cryptography;
using System.Text;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Auth;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly ITokenService _token;

    public AuthService(AppDbContext db, ITokenService token)
    {
        _db = db; _token = token;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest req)
    {
        if (await _db.Users.AnyAsync(u => u.UserName == req.UserName))
            throw new InvalidOperationException("Username already exists");

        var user = new User
        {
            UserName = req.UserName,
            PasswordHash = Hash(req.Password)
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return new AuthResponse(_token.CreateToken(user.Id, user.UserName), user.UserName);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req)
    {
        var user = await _db.Users.SingleOrDefaultAsync(u => u.UserName == req.UserName)
                   ?? throw new UnauthorizedAccessException("Invalid credentials");

        if (user.PasswordHash != Hash(req.Password))
            throw new UnauthorizedAccessException("Invalid credentials");

        return new AuthResponse(_token.CreateToken(user.Id, user.UserName), user.UserName);
    }

    public async Task<Guid> GetUserIdByNameAsync(string userName)
    {
        var user = await _db.Users.SingleAsync(u => u.UserName == userName);
        return user.Id;
    }

    private static string Hash(string input)
    {
        using var sha = SHA256.Create();
        return Convert.ToHexString(sha.ComputeHash(Encoding.UTF8.GetBytes(input)));
    }
}
