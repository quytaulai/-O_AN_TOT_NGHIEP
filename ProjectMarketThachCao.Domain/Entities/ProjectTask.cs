using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class ProjectTask : BaseEntity
{
    public Guid TaskId { get; set; }
    public Guid ProjectId { get; set; }
    public Guid TaskTemplateId { get; set; }
    public string? CustomTaskName { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public byte Status { get; set; }

    public Project Project { get; set; } = null!;
    public TaskTemplate TaskTemplate { get; set; } = null!;
}
