using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Review : BaseEntity
{
    public Guid ReviewId { get; set; }
    public Guid ProjectId { get; set; }
    public Guid CustomerId { get; set; }
    public Guid ContractorId { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public string? ReplyComment { get; set; }

    public Project Project { get; set; } = null!;
    public Customer Customer { get; set; } = null!;
    public Contractor Contractor { get; set; } = null!;
}
