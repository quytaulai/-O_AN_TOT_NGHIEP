using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class WarrantyTicket : BaseEntity
{
    public Guid TicketId { get; set; }
    public Guid WarrantyId { get; set; }
    public string IssueType { get; set; } = null!; // Thấm dột, Nứt tường, Điện nước, Bong tróc...
    public string Description { get; set; } = null!;
    public byte Status { get; set; }

    public Warranty Warranty { get; set; } = null!;
}
