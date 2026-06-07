using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Warranty : BaseEntity
{
    public Guid WarrantyId { get; set; }
    public Guid ProjectId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public byte Status { get; set; }

    public Project Project { get; set; } = null!;
    public ICollection<WarrantyTicket> WarrantyTickets { get; set; } = new List<WarrantyTicket>();
}
