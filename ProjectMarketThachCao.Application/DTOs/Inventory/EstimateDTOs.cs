using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Application.DTOs.Inventory
{
    public class CalculateEstimateRequestDto
    {
        [Required]
        public Guid ConstructionTypeId { get; set; }
        
        [Required]
        [Range(0.1, double.MaxValue)]
        public double TotalArea { get; set; }
        
        [Range(0, 100)]
        public double WastagePercent { get; set; } = 5.0; // Default 5%
        
        [Required]
        public decimal LaborCostPerM2 { get; set; }
        
        public decimal ExpectedProfit { get; set; }
        
        // Optionally pass specific material selections for each category, 
        // e.g., CategoryId -> MaterialId
        public Dictionary<Guid, Guid>? MaterialSelections { get; set; } 
    }

    public class CalculateEstimateResponseDto
    {
        public Guid ConstructionTypeId { get; set; }
        public double TotalArea { get; set; }
        public double WastagePercent { get; set; }
        
        public List<EstimateItemDto> Items { get; set; } = new();
        
        public decimal TotalMaterialCost { get; set; }
        public decimal TotalLaborCost { get; set; }
        public decimal ExpectedProfit { get; set; }
        public decimal GrandTotal { get; set; }
        public decimal SuggestedPricePerM2 { get; set; }
    }

    public class EstimateItemDto
    {
        public Guid CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        
        public Guid MaterialId { get; set; }
        public string MaterialName { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        
        public double NormQuantityPerM2 { get; set; }
        public double CalculatedQuantity { get; set; }
        
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
    }
}
