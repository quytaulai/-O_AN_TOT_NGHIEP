namespace ProjectMarketThachCao.Domain.Entities;

public class District
{
    public string DistrictCode { get; set; } = null!;
    public string ProvinceCode { get; set; } = null!;
    public string DistrictName { get; set; } = null!;

    public Province Province { get; set; } = null!;
    public ICollection<Ward> Wards { get; set; } = new List<Ward>();
}
