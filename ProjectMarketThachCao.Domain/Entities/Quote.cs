using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Quote : BaseEntity
{
    public Guid QuoteId { get; set; }
    public Guid RequestId { get; set; }
    public Guid ContractorId { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime? ValidUntil { get; set; }
    public byte Status { get; set; }

    public CustomerRequest CustomerRequest { get; set; } = null!;
    public Contractor Contractor { get; set; } = null!;
    public Contract? Contract { get; set; }
    public ICollection<QuoteItem> QuoteItems { get; set; } = new List<QuoteItem>();
}
