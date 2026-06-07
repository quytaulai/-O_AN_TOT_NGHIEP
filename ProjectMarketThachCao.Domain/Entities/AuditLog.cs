namespace ProjectMarketThachCao.Domain.Entities;

public class AuditLog
{
    public Guid AuditLogId { get; set; }
    public Guid? UserId { get; set; }
    public string AffectedTable { get; set; } = null!;
    public Guid? AffectedId { get; set; }
    public string ActionType { get; set; } = null!;
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public DateTime CreatedAt { get; set; }
}
