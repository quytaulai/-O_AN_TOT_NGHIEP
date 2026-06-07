using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers.Contractor;

[Authorize(Roles = "Contractor")]
[ApiController]
[Route("api/[controller]")]
public class ContractorController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ContractorController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok("Contractor only");
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] ContractorProfileUpdate model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.IsDeleted) return NotFound("User not found.");

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return NotFound("Contractor profile not found.");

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

        contractor.CompanyName = model.CompanyName;
        contractor.Description = model.Description;
        contractor.ProvinceCode = model.ProvinceCode;
        contractor.DistrictCode = model.DistrictCode;
        contractor.WardCode = model.WardCode;
        contractor.StreetAddress = model.StreetAddress;
        contractor.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Profile updated successfully.");
    }

    [HttpGet("statistics/export-excel")]
    public async Task<IActionResult> ExportExcelStatistics()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return NotFound("Contractor profile not found.");

        var stats = await _context.ContractorStatistics.FindAsync(contractor.ContractorId);
        
        var projects = await _context.Projects
            .Where(p => p.ContractorId == contractor.ContractorId && !p.IsDeleted)
            .ToListAsync();

        var payments = await _context.Payments
            .Include(p => p.Project)
            .Where(p => p.Project.ContractorId == contractor.ContractorId && p.Status == 2 && !p.IsDeleted)
            .OrderBy(p => p.PaymentDate)
            .ToListAsync();

        var csvBuilder = new System.Text.StringBuilder();
        csvBuilder.Append('\uFEFF'); // UTF-8 BOM
        csvBuilder.AppendLine("BAO CAO DOANH THU NHA THAU THACH CAO");
        csvBuilder.AppendLine($"Nha thau: ,{contractor.CompanyName ?? "Chua cap nhat"}");
        csvBuilder.AppendLine($"Ngay xuat bao cao: ,{DateTime.UtcNow:dd/MM/yyyy HH:mm}");
        csvBuilder.AppendLine($"Tong so du an: ,{projects.Count}");
        csvBuilder.AppendLine($"Tong doanh thu tich luy: ,{stats?.TotalRevenue ?? payments.Sum(p => p.Amount):N0} VND");
        csvBuilder.AppendLine($"Diem danh gia trung binh: ,{stats?.AverageRating ?? 0:F1} sao");
        csvBuilder.AppendLine();
        csvBuilder.AppendLine("DANH SACH CHI TIET CAC DOT THANH TOAN DA NHAN");
        csvBuilder.AppendLine("STT,Ngay thanh toan,Ma du an,Phuong thuc,Ma giao dich,So tien (VND)");

        int count = 1;
        foreach (var p in payments)
        {
            csvBuilder.AppendLine($"{count},{p.PaymentDate?.ToString("dd/MM/yyyy")},{p.ProjectId},{p.PaymentMethod},{p.TransactionNo},{p.Amount}");
            count++;
        }

        var bytes = System.Text.Encoding.UTF8.GetBytes(csvBuilder.ToString());
        return File(bytes, "text/csv", $"BaoCaoDoanhThu_{contractor.CompanyName ?? "NhaThau"}.csv");
    }
}

public class ContractorProfileUpdate
{
    public string FullName { get; set; } = null!;
    public string? Phone { get; set; }
    public string? AvatarUrl { get; set; }
    public string? CompanyName { get; set; }
    public string? Description { get; set; }
    public string? ProvinceCode { get; set; }
    public string? DistrictCode { get; set; }
    public string? WardCode { get; set; }
    public string? StreetAddress { get; set; }
}
