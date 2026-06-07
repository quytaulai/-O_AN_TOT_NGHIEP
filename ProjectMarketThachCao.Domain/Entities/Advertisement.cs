using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class AdvertisementPackage : BaseEntity
{
    [Key]
    public Guid PackageId { get; set; }
    public string Name { get; set; } = null!;
    public string Description { get; set; } = null!;
    [Column(TypeName = "decimal(18,2)")]
    public decimal Price { get; set; }
    public int DurationDays { get; set; }
    
    // Loai: 1 = VIP Tỉnh (Local), 2 = VIP Toàn quốc (Global)
    public byte PackageType { get; set; }
    
    // Điểm ưu tiên để xếp hạng (Ví dụ: Gói Global VIP có điểm 100, Local VIP có điểm 50)
    public int PriorityScore { get; set; }
    
    // Trang thai: 1 = Active, 0 = Inactive
    public byte Status { get; set; }

    public ICollection<ContractorSubscription> Subscriptions { get; set; } = new List<ContractorSubscription>();
}

public class ContractorSubscription : BaseEntity
{
    [Key]
    public Guid SubscriptionId { get; set; }
    public Guid ContractorId { get; set; }
    public Guid PackageId { get; set; }
    
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    
    // Trang thai: 1 = Active (Đang sử dụng), 0 = Expired (Đã hết hạn) hoặc Canceled
    public byte Status { get; set; }

    public Contractor Contractor { get; set; } = null!;
    public AdvertisementPackage Package { get; set; } = null!;
}
