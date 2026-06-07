using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class TaskTemplate : BaseEntity
{
    public Guid TaskTemplateId { get; set; }
    public string TemplateName { get; set; } = null!;
    public string? Description { get; set; }
    public int? EstimatedDays { get; set; }

    public ICollection<ProjectTask> ProjectTasks { get; set; } = new List<ProjectTask>();
}
