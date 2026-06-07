using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Contractor : BaseEntity
{
    public Guid ContractorId { get; set; }

    public Guid UserId { get; set; }

    public string? CompanyName { get; set; }

    public string? Description { get; set; }

    public string? ProvinceCode { get; set; }
    public string? DistrictCode { get; set; }
    public string? WardCode { get; set; }
    public string? StreetAddress { get; set; }
    public bool Verified { get; set; }
    public double Rating { get; set; } = 0;
    public int RatingCount { get; set; } = 0;

    public User User { get; set; } = null!;
    public Province? Province { get; set; }
    public District? District { get; set; }
    public Ward? Ward { get; set; }
    public ICollection<ContractorService> ContractorServices { get; set; }
        = new List<ContractorService>();
    public ICollection<ContractorSubscription> ContractorSubscriptions { get; set; }
        = new List<ContractorSubscription>();
}