using ProjectMarketThachCao.Domain.Common;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class KycProfile : BaseEntity
{
    [Key]
    public Guid KycId { get; set; }
    public Guid ContractorId { get; set; }
    public string IdCardFrontUrl { get; set; } = null!;
    public string IdCardBackUrl { get; set; } = null!;
    public string? BusinessLicenseUrl { get; set; }
    
    // 0: Pending, 1: Approved, 2: Rejected
    public byte Status { get; set; }
    public string? RejectionReason { get; set; }

    public Contractor Contractor { get; set; } = null!;
}
