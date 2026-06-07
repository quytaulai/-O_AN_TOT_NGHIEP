using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using ProjectMarketThachCao.Persistence.DbContexts;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Linq;
using System.Threading.Tasks;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContractorsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ContractorsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchContractors(
        [FromQuery] string? keyword,
        [FromQuery] decimal? rating,
        [FromQuery] string? province,
        [FromQuery] int pageIndex = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _context.Contractors
            .Include(c => c.User)
            .Where(c => !c.IsDeleted);

        if (!string.IsNullOrEmpty(keyword))
        {
            query = query.Where(c => (c.CompanyName != null && c.CompanyName.Contains(keyword)) || (c.Description != null && c.Description.Contains(keyword)));
        }

        if (!string.IsNullOrEmpty(province))
        {
            query = query.Where(c => c.ProvinceCode == province);
        }

        if (rating.HasValue)
        {
            // Join with ContractorStatistics
            query = from c in query
                    join s in _context.ContractorStatistics on c.ContractorId equals s.ContractorId into cs
                    from sub in cs.DefaultIfEmpty()
                    where sub != null && sub.AverageRating >= rating.Value
                    select c;
        }

        var totalCount = await query.CountAsync();

        var contractors = await (from c in query
                                 join s in _context.ContractorStatistics on c.ContractorId equals s.ContractorId into cs
                                 from sub in cs.DefaultIfEmpty()
                                 select new
                                 {
                                     c.ContractorId,
                                     c.CompanyName,
                                     c.Description,
                                     c.Verified,
                                     c.ProvinceCode,
                                     c.DistrictCode,
                                     c.WardCode,
                                     c.StreetAddress,
                                     AverageRating = sub != null ? sub.AverageRating : 0,
                                     FullName = c.User.FullName,
                                     Phone = c.User.Phone,
                                     AvatarUrl = c.User.AvatarUrl
                                 })
                                 .OrderByDescending(c => c.Verified)
                                 .ThenByDescending(c => c.AverageRating)
                                 .Skip((pageIndex - 1) * pageSize)
                                 .Take(pageSize)
                                 .ToListAsync();

        return Ok(new
        {
            TotalCount = totalCount,
            PageIndex = pageIndex,
            PageSize = pageSize,
            Items = contractors
        });
    }

    [Authorize(Roles = "Contractor")]
    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.UserId == userId);
            
        if (contractor == null) return NotFound("Contractor not found.");

        return Ok(new
        {
            contractor.ContractorId,
            contractor.CompanyName,
            contractor.Description,
            contractor.Verified,
            FullName = contractor.User.FullName,
            Phone = contractor.User.Phone,
            Email = contractor.User.Email,
            AvatarUrl = contractor.User.AvatarUrl
        });
    }

    [Authorize(Roles = "Contractor")]
    [HttpGet("kyc")]
    public async Task<IActionResult> GetMyKyc()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor not found.");

        var kyc = await _context.KycProfiles
            .Where(k => k.ContractorId == contractor.ContractorId && !k.IsDeleted)
            .OrderByDescending(k => k.CreatedAt)
            .FirstOrDefaultAsync();

        if (kyc == null)
            return Ok(new { Status = -1, Message = "Chưa nộp hồ sơ KYC" });

        return Ok(kyc);
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("kyc")]
    public async Task<IActionResult> SubmitKyc([FromBody] KycSubmitInput model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor not found.");

        // Check if there is already a pending KYC
        var existingKyc = await _context.KycProfiles
            .Where(k => k.ContractorId == contractor.ContractorId && !k.IsDeleted)
            .OrderByDescending(k => k.CreatedAt)
            .FirstOrDefaultAsync();

        if (existingKyc != null && existingKyc.Status == 0)
        {
            return BadRequest("Bạn đã có hồ sơ KYC đang chờ duyệt.");
        }
        if (existingKyc != null && existingKyc.Status == 1)
        {
            return BadRequest("Tài khoản của bạn đã được xác thực.");
        }

        var kyc = new KycProfile
        {
            KycId = Guid.NewGuid(),
            ContractorId = contractor.ContractorId,
            IdCardFrontUrl = model.IdCardFrontUrl,
            IdCardBackUrl = model.IdCardBackUrl,
            BusinessLicenseUrl = model.BusinessLicenseUrl,
            Status = 0, // Pending
            CreatedAt = DateTime.UtcNow
        };

        _context.KycProfiles.Add(kyc);
        
        // Reset verified status if resubmitting
        contractor.Verified = false;
        
        await _context.SaveChangesAsync();

        return Ok(kyc);
    }
}

public class KycSubmitInput
{
    public string IdCardFrontUrl { get; set; } = null!;
    public string IdCardBackUrl { get; set; } = null!;
    public string? BusinessLicenseUrl { get; set; }
}
