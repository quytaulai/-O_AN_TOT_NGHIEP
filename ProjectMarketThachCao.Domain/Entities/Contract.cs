using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Contract : BaseEntity
{
    public Guid ContractId { get; set; }
    public Guid QuoteId { get; set; }
    public string ContractNo { get; set; } = null!;
    public DateTime? SignedDate { get; set; }
    public decimal TotalAmount { get; set; }
    public byte Status { get; set; }
    public string? CustomTerms { get; set; }

    public Quote Quote { get; set; } = null!;
    public Project? Project { get; set; }
}
