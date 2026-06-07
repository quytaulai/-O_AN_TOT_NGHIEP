namespace ProjectMarketThachCao.Domain.Entities;

public class Ward
{
    public string WardCode { get; set; } = null!;
    public string DistrictCode { get; set; } = null!;
    public string WardName { get; set; } = null!;

    public District District { get; set; } = null!;
}
