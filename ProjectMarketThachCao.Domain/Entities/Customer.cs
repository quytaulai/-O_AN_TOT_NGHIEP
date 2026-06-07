using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Customer : BaseEntity
{
    public Guid CustomerId { get; set; }

    public Guid UserId { get; set; }

    public string? ProvinceCode { get; set; }
    public string? DistrictCode { get; set; }
    public string? WardCode { get; set; }
    public string? StreetAddress { get; set; }

    public User User { get; set; } = null!;
    public Province? Province { get; set; }
    public District? District { get; set; }
    public Ward? Ward { get; set; }
}