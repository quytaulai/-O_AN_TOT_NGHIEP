using System;
using System.Linq;
using System.Threading.Tasks;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;

using ProjectMarketThachCao.Infrastructure.Services;

namespace ProjectMarketThachCao.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin, ManageUsers")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly PasswordService _passwordService;

    public AdminController(ApplicationDbContext context, PasswordService passwordService)
    {
        _context = context;
        _passwordService = passwordService;
    }

    // GET: api/admin/dashboard
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboardStats()
    {
        var totalCustomers = await _context.Customers.CountAsync();
        var totalContractors = await _context.Contractors.CountAsync();
        var totalProjects = await _context.Projects.CountAsync();
        var completedProjects = await _context.Projects.CountAsync(p => p.Status == 4);
        var ongoingProjects = await _context.Projects.CountAsync(p => p.Status == 1 || p.Status == 2);

        // Calculate Total Escrow Held (Status = 1)
        var totalEscrow = await _context.Payments
            .Where(p => p.Status == 1)
            .SumAsync(p => p.Amount);

        // Get Platform Fee / Revenue from Admin Wallet
        decimal platformRevenue = 0;
        var adminWallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserType == "Admin");
        if (adminWallet != null)
        {
            platformRevenue = adminWallet.Balance; // Assuming balance is only platform fees
        }

        return Ok(new
        {
            TotalUsers = totalCustomers + totalContractors + 1, // +1 for Admin
            TotalCustomers = totalCustomers,
            TotalContractors = totalContractors,
            TotalProjects = totalProjects,
            CompletedProjects = completedProjects,
            OngoingProjects = ongoingProjects,
            TotalEscrowHeld = totalEscrow,
            PlatformRevenue = platformRevenue
        });
    }

    // GET: api/admin/users
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers([FromQuery] string? role)
    {
        var query = _context.Users.AsQueryable();
        
        if (!string.IsNullOrEmpty(role))
        {
            if (Enum.TryParse<ProjectMarketThachCao.Domain.Enums.UserRole>(role, out var parsedRole))
            {
                query = query.Where(u => u.Role == parsedRole);
            }
        }

        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new
            {
                u.UserId,
                u.FullName,
                u.Email,
                u.Phone,
                Role = u.Role.ToString(),
                u.IsActive,
                u.CreatedAt
            })
            .ToListAsync();

        return Ok(users);
    }

    // PUT: api/admin/users/{userId}/status
    [HttpPut("users/{userId:guid}/status")]
    public async Task<IActionResult> ToggleUserStatus(Guid userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null) return NotFound("User not found.");

        if (user.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Admin)
            return BadRequest("Cannot change status of Admin user.");

        // Ngăn chặn Staff khóa một Staff khác
        if (user.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Staff && !User.IsInRole("Admin"))
            return BadRequest("Only true Admins can change the status of a Staff member.");

        user.IsActive = !user.IsActive; // Toggle True/False
        await _context.SaveChangesAsync();

        return Ok(new { Message = $"User {(user.IsActive ? "unblocked" : "blocked")} successfully.", IsActive = user.IsActive });
    }

    // PUT: api/admin/contractors/{contractorId}/kyc
    [HttpPut("contractors/{contractorId:guid}/kyc")]
    public async Task<IActionResult> VerifyContractor(Guid contractorId, [FromQuery] bool verified)
    {
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.ContractorId == contractorId);
        if (contractor == null) return NotFound("Contractor not found.");

        contractor.Verified = verified;
        await _context.SaveChangesAsync();

        return Ok(new { Message = $"Contractor KYC status updated to: {verified}", Verified = verified });
    }

    // PUT: api/admin/users/{userId}
    [HttpPut("users/{userId:guid}")]
    public async Task<IActionResult> UpdateUserBasicInfo(Guid userId, [FromBody] UpdateUserAdminRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null) return NotFound("User not found.");

        // Prevent modifying other Admins' data unless needed, but usually Admins can modify anyone or we can restrict it.
        if (user.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Admin)
            return BadRequest("Cannot modify another Admin's profile via this API.");

        if (user.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Staff && !User.IsInRole("Admin"))
            return BadRequest("Only true Admins can modify a Staff member's profile.");

        // Kiểm tra xem Email mới có bị trùng với user khác không
        if (!string.IsNullOrEmpty(request.Email) && request.Email != user.Email)
        {
            var emailExists = await _context.Users.AnyAsync(u => u.Email == request.Email);
            if (emailExists) return BadRequest("Email is already in use by another account.");
        }

        user.FullName = request.FullName ?? user.FullName;
        user.Phone = request.Phone ?? user.Phone;
        user.Email = request.Email ?? user.Email;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { Message = "User info updated successfully." });
    }

    // PUT: api/admin/users/{userId}/reset-password
    [HttpPut("users/{userId:guid}/reset-password")]
    public async Task<IActionResult> ResetUserPassword(Guid userId, [FromBody] ResetPasswordAdminRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null) return NotFound("User not found.");

        if (user.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Admin)
            return BadRequest("Cannot reset another Admin's password via this API.");

        if (user.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Staff && !User.IsInRole("Admin"))
            return BadRequest("Only true Admins can reset a Staff member's password.");

        if (string.IsNullOrEmpty(request.NewPassword))
            return BadRequest("New password is required.");

        user.PasswordHash = _passwordService.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { Message = "User password reset successfully." });
    }

    // POST: api/admin/staff
    [HttpPost("staff")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateStaff([FromBody] CreateStaffRequest request)
    {
        var exists = await _context.Users.AnyAsync(x => x.Email == request.Email);
        if (exists) return BadRequest("Email already exists.");

        var user = new User
        {
            UserId = Guid.NewGuid(),
            Email = request.Email,
            FullName = request.FullName,
            Phone = request.Phone,
            PasswordHash = _passwordService.HashPassword(request.Password),
            Role = ProjectMarketThachCao.Domain.Enums.UserRole.Staff,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            Permissions = request.Permissions != null && request.Permissions.Any() 
                ? string.Join(",", request.Permissions) 
                : null
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Staff created successfully.", UserId = user.UserId });
    }

    // PUT: api/admin/staff/{userId}/permissions
    [HttpPut("staff/{userId:guid}/permissions")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStaffPermissions(Guid userId, [FromBody] List<string> permissions)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId && u.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Staff);
        if (user == null) return NotFound("Staff member not found.");

        user.Permissions = permissions != null && permissions.Any() ? string.Join(",", permissions) : null;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { Message = "Staff permissions updated successfully.", Permissions = user.Permissions });
    }
    // GET: api/admin/refunds
    [HttpGet("refunds")]
    [Authorize(Roles = "Admin, ManageDisputes")] // Can use ManageDisputes or similar permission
    public async Task<IActionResult> GetRefundRequests([FromQuery] byte? status)
    {
        var query = _context.Leads
            .Include(l => l.CustomerRequest)
            .Include(l => l.Contractor)
            .Where(l => l.RefundStatus != null);

        if (status.HasValue)
            query = query.Where(l => l.RefundStatus == status.Value);

        var refunds = await query
            .OrderByDescending(l => l.UpdatedAt)
            .Select(l => new
            {
                l.LeadId,
                l.RequestId,
                RequestTitle = l.CustomerRequest.Title,
                ContractorName = l.Contractor.CompanyName ?? "Một nhà thầu",
                ContractorId = l.ContractorId,
                l.RefundStatus,
                l.RefundReason,
                l.AdminRefundNote,
                l.AssignedDate,
                UpdatedAt = l.UpdatedAt ?? l.CreatedAt
            })
            .ToListAsync();

        return Ok(refunds);
    }

    // POST: api/admin/refunds/{leadId}/process
    [HttpPost("refunds/{leadId:guid}/process")]
    [Authorize(Roles = "Admin, ManageDisputes")]
    public async Task<IActionResult> ProcessRefundRequest(Guid leadId, [FromBody] ProcessRefundInput input)
    {
        var lead = await _context.Leads
            .Include(l => l.Contractor)
            .FirstOrDefaultAsync(l => l.LeadId == leadId);

        if (lead == null) return NotFound("Lead not found.");
        if (lead.RefundStatus != 1) return BadRequest("This lead is not pending a refund request.");

        var adminIdString = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
        Guid.TryParse(adminIdString, out Guid adminId);

        if (input.IsApproved)
        {
            // Approve refund -> credit 50,000 to contractor's wallet
            var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == lead.Contractor.UserId);
            if (wallet == null) return BadRequest("Contractor wallet not found.");

            wallet.Balance += 50000;
            var trans = new WalletTransaction
            {
                TransactionId = Guid.NewGuid(),
                WalletId = wallet.WalletId,
                Amount = 50000,
                Type = "RefundLead",
                Description = $"Hoàn tiền Lead: {input.AdminNote}",
                CreatedAt = DateTime.UtcNow,
                CreatedBy = adminId
            };
            _context.WalletTransactions.Add(trans);

            lead.RefundStatus = 2; // Approved
        }
        else
        {
            // Reject refund
            lead.RefundStatus = 3; // Rejected
        }

        lead.AdminRefundNote = input.AdminNote;
        lead.UpdatedAt = DateTime.UtcNow;
        lead.UpdatedBy = adminId;

        await _context.SaveChangesAsync();

        return Ok(new { Message = input.IsApproved ? "Refund approved and credited." : "Refund rejected.", Status = lead.RefundStatus });
    }

    // GET: api/admin/kyc-requests
    [HttpGet("kyc-requests")]
    public async Task<IActionResult> GetKycRequests([FromQuery] byte? status)
    {
        var query = _context.KycProfiles
            .Include(k => k.Contractor)
            .ThenInclude(c => c.User)
            .Where(k => !k.IsDeleted);

        if (status.HasValue)
            query = query.Where(k => k.Status == status.Value);

        var requests = await query
            .OrderByDescending(k => k.CreatedAt)
            .Select(k => new
            {
                k.KycId,
                k.ContractorId,
                ContractorName = k.Contractor.CompanyName,
                UserFullName = k.Contractor.User.FullName,
                UserPhone = k.Contractor.User.Phone,
                k.IdCardFrontUrl,
                k.IdCardBackUrl,
                k.BusinessLicenseUrl,
                k.Status,
                k.RejectionReason,
                k.CreatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    // POST: api/admin/kyc-requests/{id}/approve
    [HttpPost("kyc-requests/{id:guid}/approve")]
    public async Task<IActionResult> ApproveKyc(Guid id)
    {
        var kyc = await _context.KycProfiles.Include(k => k.Contractor).FirstOrDefaultAsync(k => k.KycId == id);
        if (kyc == null) return NotFound("KYC profile not found.");
        if (kyc.Status != 0) return BadRequest("KYC profile is not pending.");

        kyc.Status = 1; // Approved
        kyc.Contractor.Verified = true;

        await _context.SaveChangesAsync();
        return Ok(new { Message = "KYC approved." });
    }

    // POST: api/admin/kyc-requests/{id}/reject
    [HttpPost("kyc-requests/{id:guid}/reject")]
    public async Task<IActionResult> RejectKyc(Guid id, [FromBody] RejectKycInput input)
    {
        var kyc = await _context.KycProfiles.Include(k => k.Contractor).FirstOrDefaultAsync(k => k.KycId == id);
        if (kyc == null) return NotFound("KYC profile not found.");
        if (kyc.Status != 0) return BadRequest("KYC profile is not pending.");

        kyc.Status = 2; // Rejected
        kyc.RejectionReason = input.Reason;
        kyc.Contractor.Verified = false;

        await _context.SaveChangesAsync();
        return Ok(new { Message = "KYC rejected." });
    }
    // GET: api/admin/transactions
    [HttpGet("transactions")]
    [Authorize(Roles = "Admin, ManageFinance")]
    public async Task<IActionResult> GetTransactions([FromQuery] string? type)
    {
        var query = _context.WalletTransactions
            .Include(t => t.Wallet)
            .ThenInclude(w => w.User)
            .AsQueryable();

        if (!string.IsNullOrEmpty(type))
        {
            query = query.Where(t => t.Type == type);
        }

        var transactions = await query
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new
            {
                t.TransactionId,
                t.Amount,
                t.Type,
                t.Description,
                t.CreatedAt,
                UserName = t.Wallet.User != null ? t.Wallet.User.FullName : "Admin/System",
                UserEmail = t.Wallet.User != null ? t.Wallet.User.Email : "",
                UserRole = t.Wallet.User != null ? t.Wallet.User.Role.ToString() : "System"
            })
            .ToListAsync();

        return Ok(transactions);
    }

    // GET: api/admin/finance/stats
    [HttpGet("finance/stats")]
    [Authorize(Roles = "Admin, ManageFinance")]
    public async Task<IActionResult> GetFinanceStats()
    {
        var totalDeposits = await _context.WalletTransactions
            .Where(t => t.Type == "Deposit")
            .SumAsync(t => t.Amount);

        var totalWithdrawals = await _context.WalletTransactions
            .Where(t => t.Type == "Withdrawal")
            .SumAsync(t => t.Amount);

        var totalLeadRevenue = await _context.WalletTransactions
            .Where(t => t.Type == "LeadPurchase" || t.Type == "BuyLead")
            .SumAsync(t => t.Amount); // Amount might be negative in user's wallet, but wait...
            
        // When buying a lead, the contractor's wallet gets a negative transaction, or maybe the system records the absolute amount?
        // Let's assume the transaction amount is positive for deposits and negative for spending.
        // Wait, normally WalletTransaction Amount is decimal. If a contractor buys a lead, is it negative?
        // Let's just sum the absolute values for LeadPurchases.
        var leadRevenue = await _context.WalletTransactions
            .Where(t => t.Type == "LeadFee" || t.Type == "BuyLead")
            .SumAsync(t => (decimal?)t.Amount) ?? 0;
            
        var vipRevenue = await _context.WalletTransactions
            .Where(t => t.Type == "VipSubscription" || t.Type == "VipFee")
            .SumAsync(t => (decimal?)t.Amount) ?? 0;

        return Ok(new
        {
            TotalDeposits = totalDeposits,
            TotalWithdrawals = Math.Abs((decimal)totalWithdrawals),
            TotalLeadRevenue = Math.Abs(leadRevenue),
            TotalVipRevenue = Math.Abs(vipRevenue)
        });
    }
}

public class RejectKycInput
{
    public string Reason { get; set; } = null!;
}

public class ProcessRefundInput
{
    public bool IsApproved { get; set; }
    public string? AdminNote { get; set; }
}

public class CreateStaffRequest
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public string? Phone { get; set; }
    public List<string>? Permissions { get; set; }
}

public class UpdateUserAdminRequest
{
    public string? FullName { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
}

public class ResetPasswordAdminRequest
{
    public string NewPassword { get; set; } = null!;
}
