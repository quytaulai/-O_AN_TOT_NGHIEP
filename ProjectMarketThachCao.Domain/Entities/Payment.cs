using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Payment : BaseEntity
{
    public Guid PaymentId { get; set; }
    public Guid ProjectId { get; set; }
    public Guid? ScheduleId { get; set; }
    public decimal Amount { get; set; }
    public DateTime? PaymentDate { get; set; }
    public string? PaymentMethod { get; set; }
    public string? TransactionNo { get; set; }
    public byte Status { get; set; }

    public Project Project { get; set; } = null!;
    public PaymentSchedule? PaymentSchedule { get; set; }
}
