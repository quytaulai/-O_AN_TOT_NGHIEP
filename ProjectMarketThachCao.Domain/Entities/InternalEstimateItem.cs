using System;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class InternalEstimateItem
{
    [Key]
    public Guid EstimateItemId { get; set; }
    public Guid EstimateId { get; set; }
    public Guid MaterialId { get; set; }
    
    // Calculated based on Area * Norm * (1 + Wastage/100)
    public double QuantityCalculated { get; set; }
    
    public decimal UnitPrice { get; set; }
    public decimal TotalPrice { get; set; }
    
    public InternalEstimate Estimate { get; set; } = null!;
    public Material Material { get; set; } = null!;
}
