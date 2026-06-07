using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Application.DTOs.Inventory;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace ProjectMarketThachCao.Api.Controllers.Contractor
{
    [Route("api/contractor/[controller]")]
    [ApiController]
    [Authorize(Roles = "Contractor")]
    public class InventoryController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public InventoryController(ApplicationDbContext context)
        {
            _context = context;
        }

        private Guid GetContractorId()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(userIdStr, out var userId))
            {
                // In a real app, you might look up the ContractorId by UserId.
                // Assuming ContractorId is same as UserId for simplicity, or 
                // look it up:
                var contractor = _context.Contractors.FirstOrDefault(c => c.UserId == userId);
                if (contractor != null) return contractor.ContractorId;
            }
            return Guid.Empty;
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.MaterialCategories
                .Where(c => !c.IsDeleted)
                .Select(c => new MaterialCategoryDto
                {
                    CategoryId = c.CategoryId,
                    Name = c.Name,
                    Description = c.Description
                })
                .ToListAsync();

            return Ok(categories);
        }



        [HttpGet("materials")]
        public async Task<IActionResult> GetMaterials()
        {
            var contractorId = GetContractorId();
            if (contractorId == Guid.Empty) return Unauthorized("Contractor profile not found.");

            var materials = await _context.Materials
                .Include(m => m.Category)
                .Where(m => m.ContractorId == contractorId && !m.IsDeleted)
                .Select(m => new MaterialDto
                {
                    MaterialId = m.MaterialId,
                    ContractorId = m.ContractorId,
                    CategoryId = m.CategoryId,
                    CategoryName = m.Category.Name,
                    Name = m.Name,
                    Unit = m.Unit,
                    UnitPrice = m.UnitPrice,
                    Quantity = m.Quantity
                })
                .ToListAsync();

            return Ok(materials);
        }

        [HttpGet("materials/{id}")]
        public async Task<IActionResult> GetMaterial(Guid id)
        {
            var contractorId = GetContractorId();
            var material = await _context.Materials
                .Include(m => m.Category)
                .FirstOrDefaultAsync(m => m.MaterialId == id && m.ContractorId == contractorId && !m.IsDeleted);

            if (material == null) return NotFound();

            return Ok(new MaterialDto
            {
                MaterialId = material.MaterialId,
                ContractorId = material.ContractorId,
                CategoryId = material.CategoryId,
                CategoryName = material.Category.Name,
                Name = material.Name,
                Unit = material.Unit,
                UnitPrice = material.UnitPrice,
                Quantity = material.Quantity
            });
        }

        [HttpPost("materials")]
        public async Task<IActionResult> CreateMaterial([FromBody] CreateMaterialDto dto)
        {
            var contractorId = GetContractorId();
            if (contractorId == Guid.Empty) return Unauthorized("Contractor profile not found.");

            var categoryExists = await _context.MaterialCategories.AnyAsync(c => c.CategoryId == dto.CategoryId && !c.IsDeleted);
            if (!categoryExists) return BadRequest("Invalid CategoryId.");

            var material = new Material
            {
                MaterialId = Guid.NewGuid(),
                ContractorId = contractorId,
                CategoryId = dto.CategoryId,
                Name = dto.Name,
                Unit = dto.Unit,
                UnitPrice = dto.UnitPrice,
                Quantity = dto.InitialQuantity,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Materials.Add(material);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetMaterial), new { id = material.MaterialId }, new MaterialDto
            {
                MaterialId = material.MaterialId,
                ContractorId = material.ContractorId,
                CategoryId = material.CategoryId,
                CategoryName = _context.MaterialCategories.First(c => c.CategoryId == dto.CategoryId).Name,
                Name = material.Name,
                Unit = material.Unit,
                UnitPrice = material.UnitPrice,
                Quantity = material.Quantity
            });
        }

        [HttpPut("materials/{id}")]
        public async Task<IActionResult> UpdateMaterial(Guid id, [FromBody] UpdateMaterialDto dto)
        {
            var contractorId = GetContractorId();
            var material = await _context.Materials
                .FirstOrDefaultAsync(m => m.MaterialId == id && m.ContractorId == contractorId && !m.IsDeleted);

            if (material == null) return NotFound();

            if (dto.CategoryId.HasValue)
            {
                var categoryExists = await _context.MaterialCategories.AnyAsync(c => c.CategoryId == dto.CategoryId.Value && !c.IsDeleted);
                if (!categoryExists) return BadRequest("Invalid CategoryId.");
                material.CategoryId = dto.CategoryId.Value;
            }

            if (!string.IsNullOrWhiteSpace(dto.Name)) material.Name = dto.Name;
            if (!string.IsNullOrWhiteSpace(dto.Unit)) material.Unit = dto.Unit;
            if (dto.UnitPrice.HasValue) material.UnitPrice = dto.UnitPrice.Value;

            material.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("materials/{id}")]
        public async Task<IActionResult> DeleteMaterial(Guid id)
        {
            var contractorId = GetContractorId();
            var material = await _context.Materials
                .FirstOrDefaultAsync(m => m.MaterialId == id && m.ContractorId == contractorId && !m.IsDeleted);

            if (material == null) return NotFound();

            material.IsDeleted = true;
            material.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("materials/{id}/transactions")]
        public async Task<IActionResult> GetMaterialTransactions(Guid id)
        {
            var contractorId = GetContractorId();
            var material = await _context.Materials
                .FirstOrDefaultAsync(m => m.MaterialId == id && m.ContractorId == contractorId && !m.IsDeleted);

            if (material == null) return NotFound("Material not found");

            var transactions = await _context.InventoryTransactions
                .Include(t => t.Project)
                .Where(t => t.MaterialId == id)
                .OrderByDescending(t => t.TransactionDate)
                .Select(t => new InventoryTransactionDto
                {
                    TransactionId = t.TransactionId,
                    MaterialId = t.MaterialId,
                    Type = t.Type,
                    Quantity = t.Quantity,
                    UnitPrice = t.UnitPrice,
                    TransactionDate = t.TransactionDate,
                    Note = t.Note,
                    ProjectId = t.ProjectId,
                    ProjectName = t.Project != null ? "Dự án " + t.Project.ProjectId.ToString().Substring(0, 8) : null
                })
                .ToListAsync();

            return Ok(transactions);
        }

        [HttpPost("materials/{id}/transactions")]
        public async Task<IActionResult> CreateTransaction(Guid id, [FromBody] CreateTransactionDto dto)
        {
            var contractorId = GetContractorId();
            var material = await _context.Materials
                .FirstOrDefaultAsync(m => m.MaterialId == id && m.ContractorId == contractorId && !m.IsDeleted);

            if (material == null) return NotFound("Material not found");

            if (dto.Type != 1 && dto.Type != 2) return BadRequest("Invalid transaction type");

            if (dto.Type == 2) // Export
            {
                if (material.Quantity < dto.Quantity)
                    return BadRequest("Insufficient quantity in stock");
                
                material.Quantity -= dto.Quantity;
            }
            else if (dto.Type == 1) // Import
            {
                material.Quantity += dto.Quantity;
                // Cập nhật giá nhập mới nhất vào vật tư nếu có nhập giá mới
                if (dto.UnitPrice > 0) {
                    material.UnitPrice = dto.UnitPrice;
                }
            }

            var transaction = new InventoryTransaction
            {
                TransactionId = Guid.NewGuid(),
                MaterialId = id,
                Type = dto.Type,
                Quantity = dto.Quantity,
                UnitPrice = dto.UnitPrice,
                TransactionDate = DateTime.UtcNow,
                Note = dto.Note,
                ProjectId = dto.ProjectId
            };

            _context.InventoryTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok();
        }
    }
}
