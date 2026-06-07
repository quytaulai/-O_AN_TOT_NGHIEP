using System;
using System.Collections.Generic;

namespace ProjectMarketThachCao.Application.DTOs.Portfolio;

public class PortfolioProjectDto
{
    public Guid PortfolioId { get; set; }
    public Guid ContractorId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal? TotalArea { get; set; }
    public decimal? TotalCost { get; set; }
    public DateTime? CompletionDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<PortfolioImageDto> Images { get; set; } = new();
}

public class PortfolioImageDto
{
    public Guid ImageId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? Caption { get; set; }
    public bool IsCover { get; set; }
}
