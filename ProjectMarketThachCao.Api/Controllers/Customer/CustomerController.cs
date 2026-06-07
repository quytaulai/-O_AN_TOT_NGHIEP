using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers.Customer;

[Authorize(Roles = "Customer")]
[ApiController]
[Route("api/[controller]")]
public class CustomerController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CustomerController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok("Customer only");
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] CustomerProfileUpdate model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.IsDeleted) return NotFound("User not found.");

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return NotFound("Customer profile not found.");

        if (!string.IsNullOrEmpty(model.ProvinceCode))
        {
            var exists = await _context.Provinces.AnyAsync(p => p.ProvinceCode == model.ProvinceCode);
            if (!exists) return BadRequest("ProvinceCode does not exist in administrative data.");
        }

        if (!string.IsNullOrEmpty(model.DistrictCode))
        {
            var exists = await _context.Districts.AnyAsync(d => d.DistrictCode == model.DistrictCode);
            if (!exists) return BadRequest("DistrictCode does not exist in administrative data.");
        }

        if (!string.IsNullOrEmpty(model.WardCode))
        {
            var exists = await _context.Wards.AnyAsync(w => w.WardCode == model.WardCode);
            if (!exists) return BadRequest("WardCode does not exist in administrative data.");
        }

        user.FullName = model.FullName;
        user.Phone = model.Phone;
        user.AvatarUrl = model.AvatarUrl;
        user.UpdatedAt = DateTime.UtcNow;

        customer.ProvinceCode = model.ProvinceCode;
        customer.DistrictCode = model.DistrictCode;
        customer.WardCode = model.WardCode;
        customer.StreetAddress = model.StreetAddress;
        customer.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Profile updated successfully.");
    }
}

public class CustomerProfileUpdate
{
    public string FullName { get; set; } = null!;
    public string? Phone { get; set; }
    public string? AvatarUrl { get; set; }
    public string? ProvinceCode { get; set; }
    public string? DistrictCode { get; set; }
    public string? WardCode { get; set; }
    public string? StreetAddress { get; set; }
}
