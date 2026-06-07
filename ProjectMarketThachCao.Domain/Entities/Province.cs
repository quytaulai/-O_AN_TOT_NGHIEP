namespace ProjectMarketThachCao.Domain.Entities;

public class Province
{
    public string ProvinceCode { get; set; } = null!;
    public string ProvinceName { get; set; } = null!;

    public ICollection<District> Districts { get; set; } = new List<District>();
}
