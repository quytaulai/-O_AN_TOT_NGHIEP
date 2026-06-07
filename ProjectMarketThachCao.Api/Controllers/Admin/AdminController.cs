using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace ProjectMarketThachCao.Api.Controllers.Admin;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AdminController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok("Admin only");
    }

    // Nút "Tích xanh" - Xác minh giấy tờ của Chủ thầu
    [HttpPost("contractors/{contractorId}/verify")]
    public async Task<IActionResult> VerifyContractor(Guid contractorId)
    {
        var contractor = await _context.Contractors.FindAsync(contractorId);
        if (contractor == null || contractor.IsDeleted)
            return NotFound("Contractor not found.");

        contractor.Verified = true;
        contractor.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Contractor verified successfully (Tich xanh activated).");
    }

    // Ban/Unban - Khóa/Mở khóa tài khoản người dùng
    [HttpPost("users/{userId}/toggle-status")]
    public async Task<IActionResult> ToggleUserStatus(Guid userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.IsDeleted)
            return NotFound("User not found.");

        user.IsActive = !user.IsActive;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        var statusMessage = user.IsActive ? "Activated" : "Deactivated (Banned)";
        return Ok($"User account status has been toggled to: {statusMessage}.");
    }

    // Số liệu tổng quan Dashboard Admin
    [HttpGet("dashboard-stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        var totalProjects = await _context.Projects.CountAsync(p => !p.IsDeleted);
        var totalRevenue = await _context.Payments
            .Where(p => p.Status == 2 && !p.IsDeleted) // 2: Success
            .SumAsync(p => p.Amount);
        
        var totalContractors = await _context.Contractors.CountAsync(c => !c.IsDeleted);
        var totalCustomers = await _context.Customers.CountAsync(c => !c.IsDeleted);
        
        var activeRequests = await _context.CustomerRequests.CountAsync(r => r.Status == 1 && !r.IsDeleted); // 1: Open

        return Ok(new
        {
            TotalProjects = totalProjects,
            TotalRevenue = totalRevenue,
            TotalContractors = totalContractors,
            TotalCustomers = totalCustomers,
            ActiveRequests = activeRequests
        });
    }
        // Quản lý Danh Mục Vật Tư
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.MaterialCategories
                .Where(c => !c.IsDeleted)
                .Select(c => new
                {
                    c.CategoryId,
                    c.Name,
                    c.Description
                })
                .ToListAsync();

            return Ok(categories);
        }

        [HttpPost("categories")]
        public async Task<IActionResult> CreateCategory([FromBody] ProjectMarketThachCao.Application.DTOs.Inventory.MaterialCategoryDto dto)
        {
            var category = new ProjectMarketThachCao.Domain.Entities.MaterialCategory
            {
                CategoryId = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description
            };
            _context.MaterialCategories.Add(category);
            await _context.SaveChangesAsync();
            return Ok(category);
        }

        [HttpPut("categories/{id}")]
        public async Task<IActionResult> UpdateCategory(Guid id, [FromBody] ProjectMarketThachCao.Application.DTOs.Inventory.MaterialCategoryDto dto)
        {
            var category = await _context.MaterialCategories.FindAsync(id);
            if (category == null || category.IsDeleted) return NotFound("Category not found");

            category.Name = dto.Name;
            category.Description = dto.Description;
            await _context.SaveChangesAsync();
            return Ok(category);
        }

        [HttpDelete("categories/{id}")]
        public async Task<IActionResult> DeleteCategory(Guid id)
        {
            var category = await _context.MaterialCategories.FindAsync(id);
            if (category == null || category.IsDeleted)
                return NotFound("Category not found.");

            category.IsDeleted = true;
            await _context.SaveChangesAsync();
            return Ok("Category deleted successfully.");
        }

        // Quản lý Loại Công Trình (Construction Types)
        [HttpGet("construction-types")]
        public async Task<IActionResult> GetConstructionTypes()
        {
            var types = await _context.ConstructionTypes
                .Where(c => !c.IsDeleted)
                .Select(c => new { c.TypeId, c.Name, c.Description })
                .ToListAsync();
            return Ok(types);
        }

        [HttpPost("construction-types")]
        public async Task<IActionResult> CreateConstructionType([FromBody] ProjectMarketThachCao.Application.DTOs.Inventory.MaterialCategoryDto dto) // Reusing DTO for Name/Desc
        {
            var type = new ProjectMarketThachCao.Domain.Entities.ConstructionType
            {
                TypeId = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description
            };
            _context.ConstructionTypes.Add(type);
            await _context.SaveChangesAsync();
            return Ok(type);
        }

        [HttpPut("construction-types/{id}")]
        public async Task<IActionResult> UpdateConstructionType(Guid id, [FromBody] ProjectMarketThachCao.Application.DTOs.Inventory.MaterialCategoryDto dto)
        {
            var type = await _context.ConstructionTypes.FindAsync(id);
            if (type == null || type.IsDeleted) return NotFound("Construction Type not found");

            type.Name = dto.Name;
            type.Description = dto.Description;
            await _context.SaveChangesAsync();
            return Ok(type);
        }

        [HttpDelete("construction-types/{id}")]
        public async Task<IActionResult> DeleteConstructionType(Guid id)
        {
            var type = await _context.ConstructionTypes.FindAsync(id);
            if (type == null || type.IsDeleted) return NotFound("Construction Type not found");

            type.IsDeleted = true;
            await _context.SaveChangesAsync();
            return Ok("Construction Type deleted successfully");
        }

        // Material Norms endpoints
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

        [HttpPost("construction-types/{id}/norms")]
        public async Task<IActionResult> CreateMaterialNorm(Guid id, [FromBody] ProjectMarketThachCao.Application.DTOs.Inventory.CreateMaterialNormDto dto)
        {
            var typeExists = await _context.ConstructionTypes.AnyAsync(c => c.TypeId == id && !c.IsDeleted);
            if (!typeExists) return NotFound("Construction Type not found");

            var norm = new ProjectMarketThachCao.Domain.Entities.ConstructionMaterialNorm
            {
                NormId = Guid.NewGuid(),
                ConstructionTypeId = id,
                CategoryId = dto.CategoryId,
                Coefficient = dto.Coefficient
            };
            _context.ConstructionMaterialNorms.Add(norm);
            await _context.SaveChangesAsync();
            return Ok(norm);
        }

        [HttpPut("norms/{id}")]
        public async Task<IActionResult> UpdateMaterialNorm(Guid id, [FromBody] ProjectMarketThachCao.Application.DTOs.Inventory.UpdateMaterialNormDto dto)
        {
            var norm = await _context.ConstructionMaterialNorms.FindAsync(id);
            if (norm == null || norm.IsDeleted) return NotFound("Norm not found");

            norm.Coefficient = dto.Coefficient;
            await _context.SaveChangesAsync();
            return Ok(norm);
        }

        [HttpDelete("norms/{id}")]
        public async Task<IActionResult> DeleteMaterialNorm(Guid id)
        {
            var norm = await _context.ConstructionMaterialNorms.FindAsync(id);
            if (norm == null || norm.IsDeleted) return NotFound("Norm not found");

            norm.IsDeleted = true;
            await _context.SaveChangesAsync();
            return Ok("Norm deleted");
        }
    }
