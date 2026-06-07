using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class LeadActivity : BaseEntity
{
    public Guid ActivityId { get; set; }
    public Guid LeadId { get; set; }
    public string ActivityType { get; set; } = null!; // Call, Meeting, Survey, Email
    public string? Note { get; set; }

    public Lead Lead { get; set; } = null!;
}
