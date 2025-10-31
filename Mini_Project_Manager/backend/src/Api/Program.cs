// using Api.Middleware;
// using Application.Interfaces;
// // using Application.Services;
// using Infrastructure.Auth;
// using Infrastructure.Data;
// using Microsoft.AspNetCore.Authentication.JwtBearer;
// using Microsoft.EntityFrameworkCore;
// using Microsoft.IdentityModel.Tokens;
// using System.Text;
// using Infrastructure.Services;


// var builder = WebApplication.CreateBuilder(args);
// var cfg = builder.Configuration;

// // DB: switch here (SQLite recommended)
// builder.Services.AddDbContext<AppDbContext>(opts =>
//     opts.UseSqlite(cfg.GetConnectionString("Default") ?? "Data Source=app.db"));
// // In-memory alternative:
// // builder.Services.AddDbContext<AppDbContext>(opts => opts.UseInMemoryDatabase("app"));

// builder.Services.AddScoped<IAuthService, AuthService>();
// builder.Services.AddScoped<IProjectService, ProjectService>();
// builder.Services.AddScoped<ITaskService, TaskService>();
// builder.Services.AddSingleton<ITokenService, JwtTokenService>();

// builder.Services.AddControllers();
// builder.Services.AddEndpointsApiExplorer();
// builder.Services.AddSwaggerGen();

// // JWT
// var key = cfg["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key missing");
// builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
// .AddJwtBearer(o =>
// {
//     o.TokenValidationParameters = new()
//     {
//         ValidateIssuer = false,
//         ValidateAudience = false,
//         ValidateIssuerSigningKey = true,
//         IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
//         ValidateLifetime = true
//     };
// });

// builder.Services.AddAuthorization();

// // CORS for Vite dev (5173)
// builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
//     p.WithOrigins(cfg["Cors:AllowedOrigin"] ?? "http://localhost:5173")
//      .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

// var app = builder.Build();

// app.UseMiddleware<ExceptionMiddleware>();
// app.UseSwagger();
// app.UseSwaggerUI();

// app.UseCors();
// app.UseAuthentication();
// app.UseAuthorization();

// app.MapControllers();

// app.Run();

// Program.cs
using Api.Middleware;
using Application.Interfaces;
using Infrastructure.Auth;
using Infrastructure.Data;
using Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
var cfg = builder.Configuration;

// -------------------- Persistence --------------------
builder.Services.AddDbContext<AppDbContext>(opts =>
    opts.UseSqlite(cfg.GetConnectionString("Default") ?? "Data Source=app.db"));
// In-memory alternative:
// builder.Services.AddDbContext<AppDbContext>(opts => opts.UseInMemoryDatabase("app"));

// -------------------- DI (SOLID: use interfaces) --------------------
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<ITaskService, TaskService>();
builder.Services.AddSingleton<ITokenService, JwtTokenService>();

builder.Services.AddControllers();

// -------------------- Swagger (+ Bearer) --------------------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Mini Project Manager",
        Version = "v1"
    });

    // Bearer auth so Swagger can call [Authorize] endpoints
    var jwtScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter: **Bearer {your_JWT_token}**"
    };

    c.AddSecurityDefinition("Bearer", jwtScheme);
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { jwtScheme, Array.Empty<string>() }
    });
});

// -------------------- AuthN / AuthZ --------------------
var key = cfg["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key missing");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.TokenValidationParameters = new()
        {
            ValidateIssuer = false,           // set true & provide issuer if you use it
            ValidateAudience = false,         // set true & provide audience if you use it
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            ValidateLifetime = true
        };
    });

builder.Services.AddAuthorization();

// -------------------- CORS (Vite @ 5173) --------------------
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins(cfg["Cors:AllowedOrigin"] ?? "http://localhost:5173")
     .AllowAnyHeader()
     .AllowAnyMethod()
     .AllowCredentials()));

var app = builder.Build();

// -------------------- Middleware pipeline --------------------
app.UseMiddleware<ExceptionMiddleware>();

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Mini Project Manager v1");
    // c.RoutePrefix = "swagger"; // uncomment to host at /swagger
});

app.UseHttpsRedirection();

app.UseCors();

app.UseAuthentication();   // MUST be before UseAuthorization
app.UseAuthorization();

app.MapControllers();

app.Run();


// # Run on http://localhost:5000
// dotnet run --project src/Api --urls http://localhost:5000