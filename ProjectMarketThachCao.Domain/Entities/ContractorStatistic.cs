namespace ProjectMarketThachCao.Domain.Entities;

public class ContractorStatistic
{
    public Guid ContractorId { get; set; }
    public int TotalProjects { get; set; }
    public int CompletedProjects { get; set; }
    public decimal AverageRating { get; set; }
    public decimal TotalRevenue { get; set; }
    public int ResponseTimeMinutes { get; set; }
    public decimal ComplaintRate { get; set; }
    public decimal ContractorScore { get; set; }
    public DateTime UpdatedAt { get; set; }

    public Contractor Contractor { get; set; } = null!;
}
