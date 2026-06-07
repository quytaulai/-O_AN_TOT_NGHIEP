using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Project : BaseEntity
{
    public Guid ProjectId { get; set; }
    public Guid ContractId { get; set; }
    public Guid CustomerId { get; set; }
    public Guid ContractorId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int ProgressPercent { get; set; }
    public byte Status { get; set; }

    public Contract Contract { get; set; } = null!;
    public Customer Customer { get; set; } = null!;
    public Contractor Contractor { get; set; } = null!;
    
    public ICollection<ProjectTask> ProjectTasks { get; set; } = new List<ProjectTask>();
    public ICollection<ProjectLog> ProjectLogs { get; set; } = new List<ProjectLog>();
    public ICollection<PaymentSchedule> PaymentSchedules { get; set; } = new List<PaymentSchedule>();
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Warranty> Warranties { get; set; } = new List<Warranty>();
}
