using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Dispute : BaseEntity
{
    public Guid DisputeId { get; set; }
    public Guid ProjectId { get; set; }
    public Guid PaymentId { get; set; }
    public Guid CreatedByUserId { get; set; } // The user who raised the dispute
    
    public string Reason { get; set; } = null!;
    public string? EvidenceUrls { get; set; } // JSON list of image URLs
    
    // 0: Open, 1: Resolved
    public byte Status { get; set; }
    
    public string? Resolution { get; set; } // Note from Admin
    public DateTime? ResolvedAt { get; set; }
    public Guid? ResolvedByAdminId { get; set; }

    public Project Project { get; set; } = null!;
    public Payment Payment { get; set; } = null!;
    public User CreatedByUser { get; set; } = null!;
    public User? ResolvedByAdmin { get; set; }
}
