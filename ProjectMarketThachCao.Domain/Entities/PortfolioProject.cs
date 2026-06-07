using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class PortfolioProject : BaseEntity
{
    [Key]
    public Guid PortfolioId { get; set; }
    
    public Guid ContractorId { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public decimal? TotalArea { get; set; } // m2
    
    public decimal? TotalCost { get; set; } // VNĐ
    
    public DateTime? CompletionDate { get; set; }
    
    public Contractor Contractor { get; set; } = null!;
    
    public ICollection<PortfolioImage> Images { get; set; } = new List<PortfolioImage>();
}

public class PortfolioImage : BaseEntity
{
    [Key]
    public Guid ImageId { get; set; }
    
    public Guid PortfolioId { get; set; }
    
    [Required]
    public string ImageUrl { get; set; } = string.Empty;
    
    public string? Caption { get; set; } // "Before", "After", or general description
    
    public bool IsCover { get; set; } // Is this the main cover image for the portfolio
    
    public PortfolioProject Portfolio { get; set; } = null!;
}
