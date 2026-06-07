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
    public class EstimatesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EstimatesController(ApplicationDbContext context)
        {
            _context = context;
        }

        private Guid GetContractorId()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(userIdStr, out var userId))
            {
                var contractor = _context.Contractors.FirstOrDefault(c => c.UserId == userId);
                if (contractor != null) return contractor.ContractorId;
            }
            return Guid.Empty;
        }

        [HttpPost("calculate")]
        public async Task<IActionResult> CalculateEstimate([FromBody] CalculateEstimateRequestDto request)
        {
            var contractorId = GetContractorId();
            if (contractorId == Guid.Empty) return Unauthorized("Contractor profile not found.");

            // Get material norms for the construction type
            var norms = await _context.MaterialNorms
                .Include(n => n.Category)
                .Where(n => n.ConstructionTypeId == request.ConstructionTypeId && !n.IsDeleted)
                .ToListAsync();

            if (!norms.Any())
                return BadRequest("No material norms found for the selected construction type.");

            // Get contractor's materials
            var contractorMaterials = await _context.Materials
                .Where(m => m.ContractorId == contractorId && !m.IsDeleted)
                .ToListAsync();

            var response = new CalculateEstimateResponseDto
            {
                ConstructionTypeId = request.ConstructionTypeId,
                TotalArea = request.TotalArea,
                WastagePercent = request.WastagePercent
            };

            decimal totalMaterialCost = 0;

            foreach (var norm in norms)
            {
                // Determine which material to use
                Material? selectedMaterial = null;

                if (request.MaterialSelections != null && request.MaterialSelections.TryGetValue(norm.CategoryId, out var customMaterialId))
                {
                    selectedMaterial = contractorMaterials.FirstOrDefault(m => m.MaterialId == customMaterialId && m.CategoryId == norm.CategoryId);
                }
                
                // If not provided or not found, try to pick the first one matching the category
                if (selectedMaterial == null)
                {
                    selectedMaterial = contractorMaterials.FirstOrDefault(m => m.CategoryId == norm.CategoryId);
                }

                if (selectedMaterial == null)
                {
                    // Can't estimate if we don't have price for a required category
                    if (!norm.IsOptional)
                    {
                        return BadRequest($"Missing material for category: {norm.Category.Name}. Please add materials to your inventory.");
                    }
                    continue; // Skip optional
                }

                // Calculate quantity
                double exactQuantity = request.TotalArea * norm.QuantityPerM2;
                double quantityWithWastage = exactQuantity * (1 + request.WastagePercent / 100.0);
                
                decimal price = (decimal)quantityWithWastage * selectedMaterial.UnitPrice;
                totalMaterialCost += price;

                response.Items.Add(new EstimateItemDto
                {
                    CategoryId = norm.CategoryId,
                    CategoryName = norm.Category.Name,
                    MaterialId = selectedMaterial.MaterialId,
                    MaterialName = selectedMaterial.Name,
                    Unit = selectedMaterial.Unit,
                    NormQuantityPerM2 = norm.QuantityPerM2,
                    CalculatedQuantity = quantityWithWastage,
                    UnitPrice = selectedMaterial.UnitPrice,
                    TotalPrice = price
                });
            }

            response.TotalMaterialCost = totalMaterialCost;
            response.TotalLaborCost = request.LaborCostPerM2 * (decimal)request.TotalArea;
            response.ExpectedProfit = request.ExpectedProfit;
            response.GrandTotal = response.TotalMaterialCost + response.TotalLaborCost + response.ExpectedProfit;
            
            if (request.TotalArea > 0)
                response.SuggestedPricePerM2 = response.GrandTotal / (decimal)request.TotalArea;

            return Ok(response);
        }
    }
}
