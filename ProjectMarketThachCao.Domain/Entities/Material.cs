using System;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class Material
{
    [Key]
    public Guid MaterialId { get; set; }
    public Guid ContractorId { get; set; }
    public Guid CategoryId { get; set; }
    
    public string Name { get; set; } = null!;
    public string Unit { get; set; } = null!; // Tam, Thanh, m2, Cuon, etc.
    public decimal UnitPrice { get; set; }
    
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public bool IsDeleted { get; set; }
    public decimal Quantity { get; set; } // Current stock quantity

    public Contractor Contractor { get; set; } = null!;
    public MaterialCategory Category { get; set; } = null!;
}
