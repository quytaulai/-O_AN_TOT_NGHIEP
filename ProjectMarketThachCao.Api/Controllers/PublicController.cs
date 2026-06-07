using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Linq;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/public")]
public class PublicController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PublicController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("home/contractors")]
    public async Task<IActionResult> GetHomeContractors([FromQuery] string? provinceCode, [FromQuery] int pageIndex = 1, [FromQuery] int pageSize = 10)
    {
        var now = DateTime.UtcNow;

        // B1: Lọc thợ đã xác thực
        var query = _context.Contractors
            .Include(c => c.User)
            .Include(c => c.ContractorSubscriptions)
            .ThenInclude(s => s.Package)
            .Where(c => c.Verified && !c.IsDeleted);

        // B2: Nếu có ProvinceCode, ưu tiên tìm thợ cùng tỉnh
        if (!string.IsNullOrEmpty(provinceCode))
        {
            query = query.Where(c => c.ProvinceCode == provinceCode);
        }

        // Lấy dữ liệu về memory để tính toán RankScore nếu cần, hoặc dùng LINQ-to-Entities
        // Ở đây ta có thể tính điểm số trực tiếp trong câu query
        var contractors = await query
            .Select(c => new
            {
                c.ContractorId,
                c.CompanyName,
                c.UserId,
                FullName = c.User.FullName,
                c.ProvinceCode,
                // Rating ảo hoặc Rating tính từ bảng Review
                Rating = _context.Reviews.Where(r => r.ContractorId == c.ContractorId).Average(r => (double?)r.Rating) ?? 4.5,
                TotalProjects = _context.Projects.Count(p => p.ContractorId == c.ContractorId && p.Status == 4), // 4 = Completed
                // Tính điểm VIP cao nhất từ các gói đang Active (phải thoả mãn StartDate <= now)
                MaxPriorityScore = c.ContractorSubscriptions
                    .Where(s => s.Status == 1 && s.StartDate <= now && s.EndDate > now && !s.IsDeleted)
                    .Max(s => (int?)s.Package.PriorityScore) ?? 0
            })
            .ToListAsync();

        // B3: Sắp xếp theo thứ tự: VIP Score giảm dần -> Rating giảm dần -> Số dự án giảm dần
        var sortedContractors = contractors
            .OrderByDescending(c => c.MaxPriorityScore)
            .ThenByDescending(c => c.Rating)
            .ThenByDescending(c => c.TotalProjects)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        var totalCount = contractors.Count;

        return Ok(new
        {
            TotalCount = totalCount,
            PageIndex = pageIndex,
            PageSize = pageSize,
            Items = sortedContractors
        });
    }

    [HttpGet("contractors/{id}")]
    public async Task<IActionResult> GetContractorDetails(Guid id)
    {
        var contractor = await _context.Contractors
            .Include(c => c.User)
            .Include(c => c.ContractorServices)
                .ThenInclude(cs => cs.Service)
            .FirstOrDefaultAsync(c => c.ContractorId == id && !c.IsDeleted);

        if (contractor == null)
            return NotFound("Không tìm thấy thông tin thầu/thợ.");

        var reviews = await _context.Reviews
            .Where(r => r.ContractorId == id)
            .Select(r => new {
                r.ReviewId,
                r.Rating,
                r.Comment,
                r.CreatedAt,
                CustomerName = r.Customer.User.FullName
            })
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        var averageRating = reviews.Any() ? reviews.Average(r => r.Rating) : 4.5;
        var totalProjects = await _context.Projects.CountAsync(p => p.ContractorId == id && p.Status == 4);

        return Ok(new
        {
            ContractorId = contractor.ContractorId,
            CompanyName = contractor.CompanyName,
            FullName = contractor.User.FullName,
            Phone = contractor.User.Phone,
            Email = contractor.User.Email,
            Address = contractor.StreetAddress,
            Description = contractor.Description,
            ExperienceYears = 5, // Hardcoded for now if not in DB
            Avatar = contractor.User.AvatarUrl,
            Rating = averageRating,
            TotalReviews = reviews.Count,
            TotalProjects = totalProjects,
            Verified = contractor.Verified,
            Services = contractor.ContractorServices.Select(cs => cs.Service.Name).ToList(),
            Portfolio = new List<object>(), // Portfolio entity not mapped directly, sending empty
            Reviews = reviews
        });
    }

    [HttpGet("construction-types")]
    public async Task<IActionResult> GetConstructionTypes()
    {
        var types = await _context.ConstructionTypes
            .Where(c => !c.IsDeleted)
            .Select(c => new { c.TypeId, c.Name, c.Description })
            .ToListAsync();
        return Ok(types);
    }

    [HttpGet("construction-types/{id}/norms")]
    public async Task<IActionResult> GetMaterialNorms(Guid id)
    {
        var norms = await _context.ConstructionMaterialNorms
            .Include(n => n.MaterialCategory)
            .Where(n => n.ConstructionTypeId == id && !n.IsDeleted)
            .Select(n => new ProjectMarketThachCao.Application.DTOs.Inventory.MaterialNormDto
            {
                NormId = n.NormId,
                ConstructionTypeId = n.ConstructionTypeId,
                CategoryId = n.CategoryId,
                CategoryName = n.MaterialCategory.Name,
                Coefficient = n.Coefficient
            })
            .ToListAsync();
        return Ok(norms);
    }
}
