using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/services")]
public class ServiceCatalogController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ServiceCatalogController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetServices()
    {
        var services = await _context.Services
            .Where(s => !s.IsDeleted)
            .Select(s => new { s.ServiceId, s.Name, s.Description })
            .ToListAsync();
        return Ok(services);
    }

    [Authorize(Roles = "Admin, ManageVIP")]
    [HttpPost]
    public async Task<IActionResult> CreateService([FromBody] Service model)
    {
        model.ServiceId = Guid.NewGuid();
        model.CreatedAt = DateTime.UtcNow;
        _context.Services.Add(model);
        await _context.SaveChangesAsync();
        return Ok(model);
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("contractor")]
    public async Task<IActionResult> AddContractorService([FromBody] ContractorServiceInput model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();

        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var exists = await _context.ContractorServices
            .AnyAsync(cs => cs.ContractorId == contractor.ContractorId && cs.ServiceId == model.ServiceId);

        if (exists) return BadRequest("Service already registered.");

        var cs = new ContractorService
        {
            ContractorId = contractor.ContractorId,
            ServiceId = model.ServiceId,
            ExperienceYears = model.ExperienceYears
        };

        _context.ContractorServices.Add(cs);
        await _context.SaveChangesAsync();
        return Ok("Service added successfully to contractor profile.");
    }

    [HttpGet("contractor/{contractorId}")]
    public async Task<IActionResult> GetContractorServices(Guid contractorId)
    {
        var services = await _context.ContractorServices
            .Where(cs => cs.ContractorId == contractorId)
            .Select(cs => new
            {
                cs.ServiceId,
                cs.Service.Name,
                cs.ExperienceYears
            })
            .ToListAsync();
        return Ok(services);
    }
}

public class ContractorServiceInput
{
    public Guid ServiceId { get; set; }
    public int? ExperienceYears { get; set; }
}
