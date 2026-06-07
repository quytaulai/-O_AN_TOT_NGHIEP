using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class InternalEstimate
{
    [Key]
    public Guid EstimateId { get; set; }
    public Guid QuoteId { get; set; } // Linked to the generated quote
    public Guid ConstructionTypeId { get; set; }
    
    public double TotalArea { get; set; }
    public double WastagePercent { get; set; } // e.g. 5 for 5%
    
    public decimal TotalMaterialCost { get; set; }
    public decimal LaborCost { get; set; }
    public decimal ExpectedProfit { get; set; }
    
    public DateTime CreatedAt { get; set; }
    
    public Quote Quote { get; set; } = null!;
    public ConstructionType ConstructionType { get; set; } = null!;
    
    public ICollection<InternalEstimateItem> Items { get; set; } = new List<InternalEstimateItem>();
}
