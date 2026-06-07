namespace ProjectMarketThachCao.Domain.Entities;

public class QuoteItem
{
    public Guid QuoteItemId { get; set; }
    public Guid QuoteId { get; set; }
    public string ItemName { get; set; } = null!;
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Amount { get; set; }

    public Quote Quote { get; set; } = null!;
}
