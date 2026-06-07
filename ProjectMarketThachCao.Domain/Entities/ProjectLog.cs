using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class ProjectLog : BaseEntity
{
    public Guid LogId { get; set; }
    public Guid ProjectId { get; set; }
    public string Description { get; set; } = null!;

    public Project Project { get; set; } = null!;
}
