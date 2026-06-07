using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Service : BaseEntity
{
    public Guid ServiceId { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }

    public ICollection<ContractorService> ContractorServices { get; set; }
        = new List<ContractorService>();
}
