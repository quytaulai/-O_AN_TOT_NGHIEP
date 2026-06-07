using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class Wallet : BaseEntity
{
    [Key]
    public Guid WalletId { get; set; }
    public Guid UserId { get; set; }
    
    [Required]
    public string UserType { get; set; } = string.Empty; // "Contractor", "Customer", "Admin"
    
    public decimal Balance { get; set; } // Current balance in VND
    
    public User User { get; set; } = null!;
    
    public ICollection<WalletTransaction> Transactions { get; set; } = new List<WalletTransaction>();
}

public class WalletTransaction : BaseEntity
{
    [Key]
    public Guid TransactionId { get; set; }
    public Guid WalletId { get; set; }
    
    [Required]
    public string Type { get; set; } = string.Empty; // "Deposit", "Withdrawal", "Payment", "Fee"
    
    public decimal Amount { get; set; } // Positive for deposit/income, Negative for fee/payment
    public string? Description { get; set; }
    
    public Guid? ReferenceId { get; set; } // Link to QuoteId, PaymentId, etc.
    public string? ReferenceType { get; set; } // "Quote", "Payment"
    
    public DateTime CreatedAt { get; set; }
    
    public Wallet Wallet { get; set; } = null!;
}
