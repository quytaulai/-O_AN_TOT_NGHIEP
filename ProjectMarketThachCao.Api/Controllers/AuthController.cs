using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Application.DTOs.Auth;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Domain.Enums;
using ProjectMarketThachCao.Infrastructure.Services;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly PasswordService _passwordService;
    private readonly JwtService _jwtService;

    public AuthController(
        ApplicationDbContext context,
        PasswordService passwordService,
        JwtService jwtService)
    {
        _context = context;
        _passwordService = passwordService;
        _jwtService = jwtService;
    }
    
    [HttpPost("register-customer")]
    public async Task<IActionResult> RegisterCustomer(
        RegisterCustomerRequest request)
    {
        var exists = await _context.Users
            .AnyAsync(x => x.Email == request.Email);

        if (exists)
            return BadRequest("Email already exists");

        var user = new User
        {
            UserId = Guid.NewGuid(),
            Email = request.Email,
            FullName = request.FullName,
            Phone = request.Phone,
            PasswordHash = _passwordService.HashPassword(request.Password),
            Role = UserRole.Customer,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var customer = new ProjectMarketThachCao.Domain.Entities.Customer
        {
            CustomerId = Guid.NewGuid(),
            UserId = user.UserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        _context.Customers.Add(customer);

        await _context.SaveChangesAsync();

        return Ok("Register success");
    }

    [HttpPost("register-contractor")]
    public async Task<IActionResult> RegisterContractor(
        RegisterContractorRequest request)
    {
        var exists = await _context.Users
            .AnyAsync(x => x.Email == request.Email);

        if (exists)
            return BadRequest("Email already exists");

        var user = new User
        {
            UserId = Guid.NewGuid(),
            Email = request.Email,
            FullName = request.FullName,
            Phone = request.Phone,
            PasswordHash = _passwordService.HashPassword(request.Password),
            Role = UserRole.Contractor,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var contractor = new ProjectMarketThachCao.Domain.Entities.Contractor
        {
            ContractorId = Guid.NewGuid(),
            UserId = user.UserId,
            CompanyName = request.CompanyName,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        _context.Contractors.Add(contractor);

        await _context.SaveChangesAsync();

        return Ok("Register success");
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(x => x.Email == request.Email);

        if (user == null)
            return Unauthorized();

        var valid = _passwordService.VerifyPassword(
            request.Password,
            user.PasswordHash);

        if (!valid)
            return Unauthorized();

        var token = _jwtService.GenerateToken(user);

        var refreshTokenString = Guid.NewGuid().ToString("N");
        var refreshToken = new RefreshToken
        {
            RefreshTokenId = Guid.NewGuid(),
            UserId = user.UserId,
            Token = refreshTokenString,
            ExpiryDate = DateTime.UtcNow.AddDays(7),
            IsRevoked = false,
            CreatedAt = DateTime.UtcNow
        };
        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync();

        return Ok(new LoginResponse
        {
            AccessToken = token,
            RefreshToken = refreshTokenString,
            ExpiresAt = DateTime.UtcNow.AddHours(1)
        });
    }

    [HttpPost("refresh-token")]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequest request)
    {
        var storedToken = await _context.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Token == request.RefreshToken && !t.IsDeleted);

        if (storedToken == null || storedToken.IsRevoked || storedToken.ExpiryDate < DateTime.UtcNow)
            return BadRequest("Invalid or expired refresh token.");

        if (storedToken.User == null || !storedToken.User.IsActive || storedToken.User.IsDeleted)
            return BadRequest("User account is inactive or deleted.");

        storedToken.IsRevoked = true;
        storedToken.UpdatedAt = DateTime.UtcNow;

        var newAccessToken = _jwtService.GenerateToken(storedToken.User);
        var newRefreshTokenString = Guid.NewGuid().ToString("N");

        var newRefreshToken = new RefreshToken
        {
            RefreshTokenId = Guid.NewGuid(),
            UserId = storedToken.UserId,
            Token = newRefreshTokenString,
            ExpiryDate = DateTime.UtcNow.AddDays(7),
            IsRevoked = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.RefreshTokens.Add(newRefreshToken);
        await _context.SaveChangesAsync();

        return Ok(new LoginResponse
        {
            AccessToken = newAccessToken,
            RefreshToken = newRefreshTokenString,
            ExpiresAt = DateTime.UtcNow.AddHours(1)
        });
    }

    [Authorize]
    [HttpPut("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.IsDeleted) return NotFound("User not found.");

        var valid = _passwordService.VerifyPassword(request.OldPassword, user.PasswordHash);
        if (!valid) return BadRequest("Incorrect old password.");

        user.PasswordHash = _passwordService.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Password changed successfully.");
    }

    [HttpPost("seed-admin")]
    public async Task<IActionResult> SeedAdmin()
    {
        var existingAdmin = await _context.Users.FirstOrDefaultAsync(u => u.Email == "admin@marketthachcao.com");
        if (existingAdmin != null)
        {
            return BadRequest("Tài khoản admin đã tồn tại.");
        }

        var admin = new User
        {
            UserId = Guid.NewGuid(),
            Email = "admin@marketthachcao.com",
            FullName = "Administrator",
            PasswordHash = _passwordService.HashPassword("Admin@123"),
            Role = UserRole.Admin,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(admin);
        await _context.SaveChangesAsync();

        return Ok(new 
        { 
            Message = "Khởi tạo Admin thành công!", 
            Email = "admin@marketthachcao.com", 
            Password = "Admin@123" 
        });
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.IsDeleted) return NotFound("User not found.");

        object profileData = null;

        if (user.Role == UserRole.Customer)
        {
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
            profileData = new {
                user.FullName,
                user.Email,
                Phone = user.Phone,
                Address = customer?.StreetAddress,
                Role = "Customer"
            };
        }
        else if (user.Role == UserRole.Contractor)
        {
            var contractor = await _context.Contractors
                .Include(c => c.ContractorServices).ThenInclude(cs => cs.Service)
                .FirstOrDefaultAsync(c => c.UserId == userId);
            
            var reviews = await _context.Reviews
                .Where(r => r.ContractorId == contractor.ContractorId)
                .ToListAsync();
                
            var averageRating = reviews.Any() ? reviews.Average(r => r.Rating) : 4.5;
            var totalProjects = await _context.Projects.CountAsync(p => p.ContractorId == contractor.ContractorId && p.Status == 4);

            profileData = new {
                ContractorId = contractor?.ContractorId,
                user.FullName,
                user.Email,
                Phone = user.Phone,
                Address = contractor?.StreetAddress,
                CompanyName = contractor?.CompanyName,
                Description = contractor?.Description,
                ExperienceYears = 5,
                Rating = averageRating,
                TotalReviews = reviews.Count,
                TotalProjects = totalProjects,
                Verified = contractor?.Verified ?? false,
                Services = contractor?.ContractorServices.Select(cs => cs.Service.Name).ToList(),
                ServiceIds = contractor?.ContractorServices.Select(cs => cs.ServiceId).ToList(),
                Role = "Contractor"
            };
        }
        else
        {
            profileData = new {
                user.FullName,
                user.Email,
                Role = user.Role.ToString()
            };
        }

        return Ok(profileData);
    }

    public class UpdateProfileRequest
    {
        public string? FullName { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string? CompanyName { get; set; }
        public string? Description { get; set; }
        public List<Guid>? ServiceIds { get; set; }
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.IsDeleted) return NotFound("User not found.");

        if (!string.IsNullOrEmpty(request.FullName))
        {
            user.FullName = request.FullName;
        }

        if (user.Role == UserRole.Customer)
        {
            user.Phone = request.Phone;
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
            if (customer != null)
            {
                customer.StreetAddress = request.Address;
            }
        }
        else if (user.Role == UserRole.Contractor)
        {
            user.Phone = request.Phone;
            var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
            if (contractor != null)
            {
                contractor.StreetAddress = request.Address;
                contractor.CompanyName = request.CompanyName;
                if (request.Description != null)
                {
                    contractor.Description = request.Description;
                }

                if (request.ServiceIds != null)
                {
                    var existingServices = await _context.ContractorServices.Where(cs => cs.ContractorId == contractor.ContractorId).ToListAsync();
                    _context.ContractorServices.RemoveRange(existingServices);
                    
                    foreach (var sid in request.ServiceIds)
                    {
                        _context.ContractorServices.Add(new ProjectMarketThachCao.Domain.Entities.ContractorService
                        {
                            ContractorId = contractor.ContractorId,
                            ServiceId = sid,
                            ExperienceYears = 5
                        });
                    }
                }
            }
        }

        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Cập nhật hồ sơ thành công!" });
    }
}