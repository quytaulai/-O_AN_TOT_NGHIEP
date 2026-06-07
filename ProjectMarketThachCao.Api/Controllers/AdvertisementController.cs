using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/advertisement")]
public class AdvertisementController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AdvertisementController(ApplicationDbContext context)
    {
        _context = context;
    }

    // --- ADMIN APIs ---

    [Authorize(Roles = "Admin, ManageVIP")]
    [HttpPost("packages")]
    public async Task<IActionResult> CreatePackage([FromBody] CreatePackageInput model)
    {
        var package = new AdvertisementPackage
        {
            PackageId = Guid.NewGuid(),
            Name = model.Name,
            Description = model.Description,
            Price = model.Price,
            DurationDays = model.DurationDays,
            PackageType = model.PackageType, // 1: Local VIP, 2: Global VIP
            PriorityScore = model.PriorityScore,
            Status = 1, // 1: Active
            CreatedAt = DateTime.UtcNow
        };

        _context.AdvertisementPackages.Add(package);
        await _context.SaveChangesAsync();
        return Ok(package);
    }

    [Authorize(Roles = "Admin, ManageVIP")]
    [HttpPut("packages/{packageId}")]
    public async Task<IActionResult> UpdatePackage(Guid packageId, [FromBody] CreatePackageInput model)
    {
        var package = await _context.AdvertisementPackages.FindAsync(packageId);
        if (package == null || package.IsDeleted) return NotFound("Package not found.");

        package.Name = model.Name;
        package.Description = model.Description;
        package.Price = model.Price;
        package.DurationDays = model.DurationDays;
        package.PackageType = model.PackageType;
        package.PriorityScore = model.PriorityScore;
        package.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(package);
    }

    [Authorize(Roles = "Admin, ManageVIP")]
    [HttpDelete("packages/{packageId}")]
    public async Task<IActionResult> DeletePackage(Guid packageId)
    {
        var package = await _context.AdvertisementPackages.FindAsync(packageId);
        if (package == null || package.IsDeleted) return NotFound("Package not found.");

        package.IsDeleted = true;
        package.DeletedAt = DateTime.UtcNow;
        package.Status = 0; // Inactive

        await _context.SaveChangesAsync();
        return Ok(new { Message = "Package deleted successfully" });
    }

    // --- PUBLIC / CONTRACTOR APIs ---

    [HttpGet("packages")]
    public async Task<IActionResult> GetPackages()
    {
        var packages = await _context.AdvertisementPackages
            .Where(p => !p.IsDeleted && p.Status == 1)
            .OrderBy(p => p.Price)
            .ToListAsync();
            
        return Ok(packages);
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("packages/{packageId}/buy")]
    public async Task<IActionResult> BuyPackage(Guid packageId)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var package = await _context.AdvertisementPackages.FindAsync(packageId);
        if (package == null || package.IsDeleted || package.Status == 0) 
            return NotFound("Advertisement package not found or inactive.");

        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
        if (wallet == null || wallet.Balance < package.Price)
            return BadRequest($"Số dư không đủ. Vui lòng nạp tiền vào ví trước khi thanh toán. Cần ít nhất {package.Price:N0} VNĐ để mua gói này.");

        // Kiểm tra xem đã có gói nào chưa (có thể cộng dồn hoặc báo lỗi)
        // Hiện tại: Cho phép mua, nếu có gói cũ thì đánh dấu là Cancelled hoặc để song song.
        // Tốt nhất: Tìm gói active hiện tại, nếu có thì cộng ngày hoặc chặn.
        var activeSub = await _context.ContractorSubscriptions
            .Where(s => s.ContractorId == contractor.ContractorId && s.Status == 1 && s.EndDate > DateTime.UtcNow)
            .OrderByDescending(s => s.EndDate)
            .FirstOrDefaultAsync();

        DateTime startDate = DateTime.UtcNow;
        if (activeSub != null)
        {
            // Nếu mua cùng loại gói, cộng dồn. Nếu mua khác loại, có thể override hoặc cộng dồn.
            // Để đơn giản: Bắt đầu từ ngày kết thúc của gói hiện tại nếu đang active
            startDate = activeSub.EndDate;
        }

        var endDate = startDate.AddDays(package.DurationDays);

        // Trừ tiền
        wallet.Balance -= package.Price;
        
        var transaction = new WalletTransaction
        {
            TransactionId = Guid.NewGuid(),
            WalletId = wallet.WalletId,
            Type = "BuyVip",
            Amount = -package.Price,
            Description = $"Thanh toán mua gói Quảng Cáo: {package.Name}",
            CreatedAt = DateTime.UtcNow
        };
        _context.WalletTransactions.Add(transaction);

        // Tạo Subscription
        var sub = new ContractorSubscription
        {
            SubscriptionId = Guid.NewGuid(),
            ContractorId = contractor.ContractorId,
            PackageId = packageId,
            StartDate = startDate,
            EndDate = endDate,
            Status = 1,
            CreatedAt = DateTime.UtcNow
        };
        _context.ContractorSubscriptions.Add(sub);

        await _context.SaveChangesAsync();
        
        return Ok(new { 
            Message = "Mua gói thành công!", 
            SubscriptionId = sub.SubscriptionId,
            EndDate = sub.EndDate
        });
    }

    [Authorize(Roles = "Contractor")]
    [HttpGet("my-subscriptions")]
    public async Task<IActionResult> GetMySubscriptions()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var subs = await _context.ContractorSubscriptions
            .Include(s => s.Package)
            .Where(s => s.ContractorId == contractor.ContractorId && !s.IsDeleted)
            .OrderByDescending(s => s.EndDate)
            .Select(s => new {
                s.SubscriptionId,
                PackageName = s.Package.Name,
                s.Package.PackageType,
                s.Package.PriorityScore,
                s.StartDate,
                s.EndDate,
                s.Status,
                IsActive = s.Status == 1 && s.EndDate > DateTime.UtcNow
            })
            .ToListAsync();

        return Ok(subs);
    }
}

public class CreatePackageInput
{
    public string Name { get; set; } = null!;
    public string Description { get; set; } = null!;
    public decimal Price { get; set; }
    public int DurationDays { get; set; }
    public byte PackageType { get; set; }
    public int PriorityScore { get; set; }
}
