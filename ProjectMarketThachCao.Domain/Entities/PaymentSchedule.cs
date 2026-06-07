using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class PaymentSchedule : BaseEntity
{
    public Guid ScheduleId { get; set; }
    public Guid ProjectId { get; set; }
    public string PhaseName { get; set; } = null!;
    public decimal Amount { get; set; }
    public DateTime? DueDate { get; set; }
    public byte Status { get; set; }

    public Project Project { get; set; } = null!;
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
