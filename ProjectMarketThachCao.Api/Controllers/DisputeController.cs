using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;
using System.Text.Json;
using System.Collections.Generic;
using ProjectMarketThachCao.Api.Services;

namespace ProjectMarketThachCao.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DisputeController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public DisputeController(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public class CreateDisputeRequest
    {
        public Guid PaymentId { get; set; }
        public string Reason { get; set; } = null!;
        public List<string> EvidenceUrls { get; set; } = new List<string>();
    }

    public class ResolveDisputeRequest
    {
        public string Action { get; set; } = null!; // "Refund", "Release", or "Custom"
        public string AdminNote { get; set; } = null!;
        public decimal? CustomContractorPercent { get; set; } // e.g., 50
        public decimal? CustomCustomerPercent { get; set; } // e.g., 45
    }

    // POST: api/dispute/raise
    // Called by Customer or Contractor
    [HttpPost("raise")]
    [Authorize]
    public async Task<IActionResult> RaiseDispute([FromBody] CreateDisputeRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var payment = await _context.Payments
            .Include(p => p.Project)
            .FirstOrDefaultAsync(p => p.PaymentId == request.PaymentId);

        if (payment == null) return NotFound("Payment not found.");
        if (payment.Status != 1) return BadRequest("Payment is not in Escrow Held status, cannot dispute.");

        // Check permission (must be Customer or Contractor of the project)
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);

        bool isParticipant = false;
        if (customer != null && payment.Project.CustomerId == customer.CustomerId) isParticipant = true;
        if (contractor != null && payment.Project.ContractorId == contractor.ContractorId) isParticipant = true;

        if (!isParticipant) return StatusCode(403, "You are not part of this project.");

        var dispute = new Dispute
        {
            DisputeId = Guid.NewGuid(),
            ProjectId = payment.ProjectId,
            PaymentId = payment.PaymentId,
            CreatedByUserId = userId,
            Reason = request.Reason,
            EvidenceUrls = JsonSerializer.Serialize(request.EvidenceUrls),
            Status = 0, // Open
            CreatedAt = DateTime.UtcNow
        };

        _context.Disputes.Add(dispute);
        
        // Freeze payment
        payment.Status = 4; // 4 = Disputed

        await _context.SaveChangesAsync();

        // Notify the other party
        var projectCustomer = await _context.Customers.FirstOrDefaultAsync(c => c.CustomerId == payment.Project.CustomerId);
        var projectContractor = await _context.Contractors.FirstOrDefaultAsync(c => c.ContractorId == payment.Project.ContractorId);
        
        Guid userToNotify = Guid.Empty;
        if (projectCustomer != null && projectCustomer.UserId != userId) userToNotify = projectCustomer.UserId;
        else if (projectContractor != null && projectContractor.UserId != userId) userToNotify = projectContractor.UserId;

        if (userToNotify != Guid.Empty)
        {
            await _notificationService.SendNotificationAsync(
                userToNotify,
                "Có khiếu nại mới",
                $"Dự án mã {payment.Project.ProjectId.ToString().Substring(0, 8)} vừa bị khiếu nại. Hệ thống Escrow đã tạm khóa khoản thanh toán. Vui lòng kiểm tra chi tiết.",
                "Dispute"
            );
        }

        return Ok(new { Message = "Dispute raised successfully. Payment is now frozen.", DisputeId = dispute.DisputeId });
    }

    // POST: api/dispute/{disputeId}/resolve
    // Called by Admin
    [HttpPost("{disputeId}/resolve")]
    [Authorize(Roles = "Admin, ManageDisputes")]
    public async Task<IActionResult> ResolveDispute(Guid disputeId, [FromBody] ResolveDisputeRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var adminUserId)) return Unauthorized();

        var dispute = await _context.Disputes
            .Include(d => d.Payment)
            .ThenInclude(p => p.Project)
            .FirstOrDefaultAsync(d => d.DisputeId == disputeId);

        if (dispute == null) return NotFound("Dispute not found.");
        if (dispute.Status != 0) return BadRequest("Dispute is already resolved.");

        dispute.Resolution = request.AdminNote;
        dispute.ResolvedAt = DateTime.UtcNow;
        dispute.ResolvedByAdminId = adminUserId;
        dispute.Status = 1; // Resolved

        if (request.Action == "Refund")
        {
            // Refund to Customer's Wallet
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.CustomerId == dispute.Payment.Project.CustomerId);
            if (customer == null) return BadRequest("Customer not found.");

            var customerWallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == customer.UserId);
            if (customerWallet == null)
            {
                customerWallet = new Wallet { WalletId = Guid.NewGuid(), UserId = customer.UserId, Balance = 0, CreatedAt = DateTime.UtcNow };
                _context.Wallets.Add(customerWallet);
            }

            customerWallet.Balance += dispute.Payment.Amount;
            customerWallet.UpdatedAt = DateTime.UtcNow;

            _context.WalletTransactions.Add(new WalletTransaction
            {
                TransactionId = Guid.NewGuid(),
                WalletId = customerWallet.WalletId,
                Type = "DisputeRefund",
                Amount = dispute.Payment.Amount,
                Description = $"Hoàn tiền từ khiếu nại dự án {dispute.ProjectId}",
                CreatedAt = DateTime.UtcNow
            });

            dispute.Payment.Status = 3; // 3 = Refunded (Now stored in Wallet)
        }
        else if (request.Action == "Release")
        {
            // Release to Contractor
            var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.ContractorId == dispute.Payment.Project.ContractorId);
            if (contractor == null) return BadRequest("Contractor not found.");

            var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == contractor.UserId);
            if (wallet == null)
            {
                wallet = new Wallet { WalletId = Guid.NewGuid(), UserId = contractor.UserId, Balance = 0, CreatedAt = DateTime.UtcNow };
                _context.Wallets.Add(wallet);
            }

            decimal platformFeePercent = 5.0m;
            decimal feeAmount = dispute.Payment.Amount * (platformFeePercent / 100m);
            decimal releaseAmount = dispute.Payment.Amount - feeAmount;

            wallet.Balance += releaseAmount;
            wallet.UpdatedAt = DateTime.UtcNow;

            _context.WalletTransactions.Add(new WalletTransaction
            {
                TransactionId = Guid.NewGuid(),
                WalletId = wallet.WalletId,
                Type = "DisputeRelease",
                Amount = releaseAmount,
                Description = $"Nhận giải ngân từ Dispute {dispute.DisputeId} (Đã trừ {platformFeePercent}% phí nền tảng)",
                CreatedAt = DateTime.UtcNow
            });

            dispute.Payment.Status = 2; // 2 = Released
        }
        else if (request.Action == "Custom")
        {
            if (request.CustomContractorPercent == null || request.CustomCustomerPercent == null)
                return BadRequest("Custom action requires CustomContractorPercent and CustomCustomerPercent.");
            
            if (request.CustomContractorPercent + request.CustomCustomerPercent > 100)
                return BadRequest("Total percentages cannot exceed 100.");

            decimal contractorPercent = request.CustomContractorPercent.Value;
            
            if (contractorPercent > 0)
            {
                var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.ContractorId == dispute.Payment.Project.ContractorId);
                if (contractor == null) return BadRequest("Contractor not found.");

                var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == contractor.UserId);
                if (wallet == null)
                {
                    wallet = new Wallet { WalletId = Guid.NewGuid(), UserId = contractor.UserId, Balance = 0, CreatedAt = DateTime.UtcNow };
                    _context.Wallets.Add(wallet);
                }

                decimal releaseAmount = dispute.Payment.Amount * (contractorPercent / 100m);
                wallet.Balance += releaseAmount;
                wallet.UpdatedAt = DateTime.UtcNow;

                _context.WalletTransactions.Add(new WalletTransaction
                {
                    TransactionId = Guid.NewGuid(),
                    WalletId = wallet.WalletId,
                    Type = "DisputeCustomRelease",
                    Amount = releaseAmount,
                    Description = $"Giải ngân theo phán quyết Admin từ Dispute {dispute.DisputeId} ({contractorPercent}%)",
                    CreatedAt = DateTime.UtcNow
                });
            }

            decimal customerPercent = request.CustomCustomerPercent.Value;
            if (customerPercent > 0)
            {
                var customer = await _context.Customers.FirstOrDefaultAsync(c => c.CustomerId == dispute.Payment.Project.CustomerId);
                if (customer != null)
                {
                    var customerWallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == customer.UserId);
                    if (customerWallet == null)
                    {
                        customerWallet = new Wallet { WalletId = Guid.NewGuid(), UserId = customer.UserId, Balance = 0, CreatedAt = DateTime.UtcNow };
                        _context.Wallets.Add(customerWallet);
                    }

                    decimal refundAmount = dispute.Payment.Amount * (customerPercent / 100m);
                    customerWallet.Balance += refundAmount;
                    customerWallet.UpdatedAt = DateTime.UtcNow;

                    _context.WalletTransactions.Add(new WalletTransaction
                    {
                        TransactionId = Guid.NewGuid(),
                        WalletId = customerWallet.WalletId,
                        Type = "DisputeCustomRefund",
                        Amount = refundAmount,
                        Description = $"Hoàn tiền theo phán quyết Admin từ Dispute {dispute.DisputeId} ({customerPercent}%)",
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }

            dispute.Payment.Status = 5; // 5 = Custom Resolved (Partial Refund/Release)
        }
        else
        {
            return BadRequest("Invalid Action. Must be 'Refund', 'Release', or 'Custom'.");
        }

        await _context.SaveChangesAsync();

        var customerUser = await _context.Customers.Where(c => c.CustomerId == dispute.Payment.Project.CustomerId).Select(c => c.UserId).FirstOrDefaultAsync();
        var contractorUser = await _context.Contractors.Where(c => c.ContractorId == dispute.Payment.Project.ContractorId).Select(c => c.UserId).FirstOrDefaultAsync();

        if (customerUser != Guid.Empty)
        {
            await _notificationService.SendNotificationAsync(
                customerUser,
                "Khiếu nại đã được giải quyết",
                $"Admin đã phân xử khiếu nại cho dự án mã {dispute.Payment.Project.ProjectId.ToString().Substring(0, 8)}. Quyết định: {request.Action}.",
                "Dispute"
            );
        }
        if (contractorUser != Guid.Empty)
        {
            await _notificationService.SendNotificationAsync(
                contractorUser,
                "Khiếu nại đã được giải quyết",
                $"Admin đã phân xử khiếu nại cho dự án mã {dispute.Payment.Project.ProjectId.ToString().Substring(0, 8)}. Quyết định: {request.Action}.",
                "Dispute"
            );
        }

        return Ok(new { Message = $"Dispute resolved. Action taken: {request.Action}." });
    }

    // GET: api/dispute/{disputeId}/chat
    // Admin uses this to read the chat history of the disputed project
    [HttpGet("{disputeId}/chat")]
    [Authorize(Roles = "Admin, ManageDisputes")]
    public async Task<IActionResult> GetDisputeChat(Guid disputeId)
    {
        var dispute = await _context.Disputes
            .Include(d => d.Project)
            .FirstOrDefaultAsync(d => d.DisputeId == disputeId);

        if (dispute == null) return NotFound("Dispute not found.");

        var chatRoom = await _context.ChatRooms
            .Include(c => c.ChatMessages)
            .ThenInclude(m => m.Sender)
            .FirstOrDefaultAsync(c => c.ProjectId == dispute.ProjectId);

        if (chatRoom == null) return NotFound("No chat history found for this project.");

        var messages = chatRoom.ChatMessages.OrderBy(m => m.CreatedAt).Select(m => new
        {
            m.MessageId,
            SenderId = m.SenderId,
            SenderName = m.Sender.FullName,
            Role = m.Sender.Role.ToString(),
            m.Content,
            m.CreatedAt
        });

        return Ok(new { RoomId = chatRoom.RoomId, Messages = messages });
    }

    public class AdminChatMessageRequest
    {
        public string Content { get; set; } = null!;
    }

    // POST: api/dispute/{disputeId}/chat
    // Admin uses this to send a message into the disputed project's chat room
    [HttpPost("{disputeId}/chat")]
    [Authorize(Roles = "Admin, ManageDisputes")]
    public async Task<IActionResult> SendAdminMessage(Guid disputeId, [FromBody] AdminChatMessageRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var adminUserId)) return Unauthorized();

        var dispute = await _context.Disputes
            .FirstOrDefaultAsync(d => d.DisputeId == disputeId);

        if (dispute == null) return NotFound("Dispute not found.");

        var chatRoom = await _context.ChatRooms
            .FirstOrDefaultAsync(c => c.ProjectId == dispute.ProjectId);

        if (chatRoom == null) return NotFound("No chat room exists for this project.");

        var message = new ChatMessage
        {
            MessageId = Guid.NewGuid(),
            RoomId = chatRoom.RoomId,
            SenderId = adminUserId,
            Content = request.Content,
            CreatedAt = DateTime.UtcNow
        };

        _context.ChatMessages.Add(message);
        
        chatRoom.LastMessageAt = DateTime.UtcNow;
        
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Message sent successfully." });
    }

    // GET: api/dispute
    // Admin lists all disputes
    [HttpGet]
    [Authorize(Roles = "Admin, ManageDisputes")]
    public async Task<IActionResult> GetAllDisputes([FromQuery] int? status)
    {
        var query = _context.Disputes
            .Include(d => d.Payment)
            .ThenInclude(p => p.Project)
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(d => d.Status == status.Value);
        }

        var disputes = await query
            .OrderByDescending(d => d.CreatedAt)
            .Select(d => new
            {
                d.DisputeId,
                d.ProjectId,
                d.PaymentId,
                d.Reason,
                d.Status,
                d.CreatedAt,
                ProjectTitle = "Dự án " + d.ProjectId.ToString().Substring(0, 8),
                PaymentAmount = d.Payment.Amount
            })
            .ToListAsync();

        return Ok(disputes);
    }

    // GET: api/dispute/{disputeId}
    // Admin views dispute details
    [HttpGet("{disputeId:guid}")]
    [Authorize(Roles = "Admin, ManageDisputes")]
    public async Task<IActionResult> GetDisputeDetail(Guid disputeId)
    {
        var dispute = await _context.Disputes
            .Include(d => d.Payment)
            .ThenInclude(p => p.Project)
            .FirstOrDefaultAsync(d => d.DisputeId == disputeId);

        if (dispute == null) return NotFound("Dispute not found.");

        return Ok(new
        {
            dispute.DisputeId,
            dispute.ProjectId,
            dispute.PaymentId,
            dispute.Reason,
            EvidenceUrls = string.IsNullOrEmpty(dispute.EvidenceUrls) ? new List<string>() : JsonSerializer.Deserialize<List<string>>(dispute.EvidenceUrls),
            dispute.Status,
            dispute.CreatedAt,
            PaymentAmount = dispute.Payment.Amount,
            dispute.Payment.PaymentMethod
        });
    }
}
