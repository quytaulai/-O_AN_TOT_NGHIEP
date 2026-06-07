using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Application.DTOs.Portfolio;

public class CreatePortfolioRequest
{
    [Required]
    public string Title { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public decimal? TotalArea { get; set; }
    
    public decimal? TotalCost { get; set; }
    
    public DateTime? CompletionDate { get; set; }
    
    public List<PortfolioImageRequest> Images { get; set; } = new();
}

public class PortfolioImageRequest
{
    [Required]
    public string ImageUrl { get; set; } = string.Empty;
    
    public string? Caption { get; set; }
    
    public bool IsCover { get; set; }
}
