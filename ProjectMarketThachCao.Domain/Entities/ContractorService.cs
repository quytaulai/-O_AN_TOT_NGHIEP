namespace ProjectMarketThachCao.Domain.Entities;

public class ContractorService
{
    public Guid ContractorId { get; set; }
    public Guid ServiceId { get; set; }
    public int? ExperienceYears { get; set; }

    public Contractor Contractor { get; set; } = null!;
    public Service Service { get; set; } = null!;
}
