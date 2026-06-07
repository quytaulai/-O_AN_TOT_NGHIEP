using System;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class MaterialNorm
{
    [Key]
    public Guid NormId { get; set; }
    public Guid ConstructionTypeId { get; set; }
    public Guid CategoryId { get; set; }
    
    // Formula: how much quantity is needed for 1 m2
    public double QuantityPerM2 { get; set; }
    
    public bool IsOptional { get; set; } // e.g. Bong thuy tinh, Xop chong nong
    
    public bool IsDeleted { get; set; }

    public ConstructionType ConstructionType { get; set; } = null!;
    public MaterialCategory Category { get; set; } = null!;
}
