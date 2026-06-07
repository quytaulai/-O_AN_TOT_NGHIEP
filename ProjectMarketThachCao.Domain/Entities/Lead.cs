using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Lead : BaseEntity
{
    public Guid LeadId { get; set; }
    public Guid RequestId { get; set; }
    public Guid ContractorId { get; set; }
    public byte Status { get; set; }
    public DateTime AssignedDate { get; set; }

    // Refund fields
    public byte? RefundStatus { get; set; } // null: No request, 1: Pending, 2: Approved, 3: Rejected
    public string? RefundReason { get; set; }
    public string? AdminRefundNote { get; set; }

    public CustomerRequest CustomerRequest { get; set; } = null!;
    public Contractor Contractor { get; set; } = null!;
    public ICollection<LeadActivity> LeadActivities { get; set; } = new List<LeadActivity>();
}
