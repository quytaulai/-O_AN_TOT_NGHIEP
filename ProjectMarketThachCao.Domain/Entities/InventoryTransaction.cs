using System;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class InventoryTransaction
{
    [Key]
    public Guid TransactionId { get; set; }
    public Guid MaterialId { get; set; }
    
    /// <summary>
    /// 1: Nhập kho (Import)
    /// 2: Xuất kho (Export)
    /// </summary>
    public byte Type { get; set; } 
    
    public decimal Quantity { get; set; }
    
    /// <summary>
    /// Đơn giá nhập hoặc đơn giá xuất
    /// </summary>
    public decimal UnitPrice { get; set; }
    
    public DateTime TransactionDate { get; set; }
    
    public string? Note { get; set; }
    
    /// <summary>
    /// Dự án liên quan (khi xuất kho)
    /// </summary>
    public Guid? ProjectId { get; set; }

    public Material Material { get; set; } = null!;
    public Project? Project { get; set; }
}
