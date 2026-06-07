using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class CustomerRequest : BaseEntity
{
    public Guid RequestId { get; set; }
    public Guid CustomerId { get; set; }
    public string Title { get; set; } = null!;
    public string? Description { get; set; }
    public decimal? Area { get; set; }
    public decimal? Budget { get; set; }
    public string? ProvinceCode { get; set; }
    public string? DistrictCode { get; set; }
    public string? WardCode { get; set; }
    public string? StreetAddress { get; set; }
    public byte Status { get; set; }
    
    // Nếu có giá trị, đây là Yêu cầu Chỉ định (Direct Hire) dành riêng cho Contractor này
    public Guid? TargetContractorId { get; set; }

    public Guid? ConstructionTypeId { get; set; }

    public Customer Customer { get; set; } = null!;
    public Province? Province { get; set; }
    public District? District { get; set; }
    public Ward? Ward { get; set; }
    public ConstructionType? ConstructionType { get; set; }
    
    public ICollection<Lead> Leads { get; set; } = new List<Lead>();
    public ICollection<Quote> Quotes { get; set; } = new List<Quote>();
}
