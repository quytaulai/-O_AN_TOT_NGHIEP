using System;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Application.DTOs.Inventory
{
    public class MaterialCategoryDto
    {
        public Guid CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }

    public class MaterialDto
    {
        public Guid MaterialId { get; set; }
        public Guid ContractorId { get; set; }
        public Guid CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public decimal Quantity { get; set; }
    }

    public class CreateMaterialDto
    {
        [Required]
        public Guid CategoryId { get; set; }
        
        [Required]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        public string Unit { get; set; } = string.Empty;
        
        [Required]
        [Range(0, double.MaxValue)]
        public decimal UnitPrice { get; set; }

        public decimal InitialQuantity { get; set; }
    }

    public class UpdateMaterialDto
    {
        public Guid? CategoryId { get; set; }
        public string? Name { get; set; }
        public string? Unit { get; set; }
        
        [Range(0, double.MaxValue)]
        public decimal? UnitPrice { get; set; }
    }

    public class InventoryTransactionDto
    {
        public Guid TransactionId { get; set; }
        public Guid MaterialId { get; set; }
        public byte Type { get; set; } 
        public decimal Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public DateTime TransactionDate { get; set; }
        public string? Note { get; set; }
        public Guid? ProjectId { get; set; }
        public string? ProjectName { get; set; }
    }

    public class CreateTransactionDto
    {
        [Required]
        public byte Type { get; set; } // 1: Import, 2: Export
        
        [Required]
        [Range(0.01, double.MaxValue)]
        public decimal Quantity { get; set; }
        
        public decimal UnitPrice { get; set; } // Can be 0 if exporting
        
        public string? Note { get; set; }
        
        public Guid? ProjectId { get; set; }
    }
}
