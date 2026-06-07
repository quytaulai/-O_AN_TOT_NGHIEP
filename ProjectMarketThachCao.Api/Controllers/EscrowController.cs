using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;
using System.Collections.Generic;

using ProjectMarketThachCao.Api.Services;

namespace ProjectMarketThachCao.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class EscrowController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly INotificationService _notificationService;

    public EscrowController(ApplicationDbContext context, IConfiguration configuration, INotificationService notificationService)
    {
        _context = context;
        _configuration = configuration;
        _notificationService = notificationService;
    }

    public class EscrowDepositInput
    {
        public Guid ProjectId { get; set; }
        public Guid? ScheduleId { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = "WALLET"; // "WALLET" or "VNPAY"
    }

    // POST: api/escrow/deposit
    [HttpPost("deposit")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> CreateEscrowDeposit([FromBody] EscrowDepositInput input)
    {
        var project = await _context.Projects.FindAsync(input.ProjectId);
        if (project == null) return NotFound("Project not found.");

        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null || project.CustomerId != customer.CustomerId)
            return StatusCode(403, "You can only deposit escrow for your own projects.");

        // Kiểm tra xem Giai đoạn này (hoặc toàn bộ dự án nếu không truyền ScheduleId) đã được thanh toán chưa
        var existingPaymentQuery = _context.Payments
            .Where(p => p.ProjectId == input.ProjectId && p.Status > 0 && p.Status < 99);
            
        if (input.ScheduleId.HasValue)
        {
            existingPaymentQuery = existingPaymentQuery.Where(p => p.ScheduleId == input.ScheduleId.Value);
        }
        else
        {
            // Nếu thanh toán toàn bộ (không có đợt), đảm bảo chưa có khoản thanh toán chung nào
            existingPaymentQuery = existingPaymentQuery.Where(p => p.ScheduleId == null);
        }

        var existingPayment = await existingPaymentQuery.FirstOrDefaultAsync();
            
        if (existingPayment != null)
        {
            return BadRequest(input.ScheduleId.HasValue 
                ? "Đợt thanh toán này đã được xử lý Escrow." 
                : "Dự án này đã được thanh toán tổng hoặc đang trong trạng thái xử lý Escrow.");
        }


        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);

        var payment = new Payment
        {
            PaymentId = Guid.NewGuid(),
            ProjectId = input.ProjectId,
            ScheduleId = input.ScheduleId,
            Amount = input.Amount,
            Status = 0, // Pending
            PaymentMethod = "VNPAY_ESCROW",
            CreatedAt = DateTime.UtcNow
        };

        if (input.PaymentMethod.ToUpper() == "WALLET")
        {
            if (wallet == null || wallet.Balance < input.Amount)
            {
                return BadRequest("Số dư ví không đủ. Vui lòng nạp thêm tiền hoặc chọn thanh toán qua VNPAY.");
            }

            // Trừ thẳng tiền từ Wallet Balance
            wallet.Balance -= input.Amount;
            wallet.UpdatedAt = DateTime.UtcNow;

            _context.WalletTransactions.Add(new WalletTransaction
            {
                TransactionId = Guid.NewGuid(),
                WalletId = wallet.WalletId,
                Type = "PaymentEscrow",
                Amount = -input.Amount,
                Description = $"Thanh toán Escrow cho dự án {project.ProjectId} từ số dư ví",
                CreatedAt = DateTime.UtcNow
            });

            payment.Status = 1; // 1 = Escrow Held
            payment.PaymentMethod = "WALLET_ESCROW";
            payment.PaymentDate = DateTime.UtcNow;

            if (input.ScheduleId.HasValue)
            {
                var schedule = await _context.PaymentSchedules.FindAsync(input.ScheduleId.Value);
                if (schedule != null) schedule.Status = 1;
            }
            
            _context.Payments.Add(payment);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Thanh toán thành công bằng số dư ví.", PaymentId = payment.PaymentId, IsWalletPaid = true });
        }
        else if (input.PaymentMethod.ToUpper() == "VNPAY")
        {
            // Nếu chọn VNPAY, tiếp tục tạo link VNPAY
            _context.Payments.Add(payment);
            await _context.SaveChangesAsync();

        var vnp_TmnCode = _configuration["VN_Pay:VNP_TmnCode"];
        var vnp_HashSecret = _configuration["VN_Pay:VNP_HashSecret"];
        var vnp_Url = _configuration["VN_Pay:VNP_Url"];
        var vnp_ReturnUrl = $"{Request.Scheme}://{Request.Host}/api/escrow/vnpay-return";

        var vnpParams = new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            { "vnp_Version", "2.1.0" },
            { "vnp_Command", "pay" },
            { "vnp_TmnCode", vnp_TmnCode! },
            { "vnp_Amount", ((long)(input.Amount * 100)).ToString() },
            { "vnp_CreateDate", DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss") },
            { "vnp_CurrCode", "VND" },
            { "vnp_IpAddr", HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1" },
            { "vnp_Locale", "vn" },
            { "vnp_OrderInfo", $"Deposit Escrow cho Project {project.ProjectId}" },
            { "vnp_OrderType", "other" },
            { "vnp_ReturnUrl", vnp_ReturnUrl },
            { "vnp_TxnRef", payment.PaymentId.ToString("N") }
        };

        var rawDataBuilder = new System.Text.StringBuilder();
        var queryBuilder = new System.Text.StringBuilder();
        foreach (var kv in vnpParams)
        {
            if (rawDataBuilder.Length > 0)
            {
                rawDataBuilder.Append("&");
                queryBuilder.Append("&");
            }
            rawDataBuilder.Append(kv.Key + "=" + System.Net.WebUtility.UrlEncode(kv.Value));
            queryBuilder.Append(kv.Key + "=" + System.Net.WebUtility.UrlEncode(kv.Value));
        }

        var signData = rawDataBuilder.ToString();
        var keyBytes = System.Text.Encoding.UTF8.GetBytes(vnp_HashSecret!);
        var inputBytes = System.Text.Encoding.UTF8.GetBytes(signData);
        using var hmac = new System.Security.Cryptography.HMACSHA512(keyBytes);
        var hashBytes = hmac.ComputeHash(inputBytes);
        
        var hashBuilder = new System.Text.StringBuilder();
        foreach (var b in hashBytes)
        {
            hashBuilder.Append(b.ToString("x2"));
        }
        var vnp_SecureHash = hashBuilder.ToString();

        var paymentUrl = vnp_Url + "?" + queryBuilder.ToString() + "&vnp_SecureHash=" + vnp_SecureHash;

        return Ok(new { PaymentId = payment.PaymentId, PaymentUrl = paymentUrl });
        }
        else
        {
            return BadRequest("Phương thức thanh toán không hợp lệ (hỗ trợ WALLET hoặc VNPAY).");
        }
    }

    [HttpGet("vnpay-return")]
    public async Task<IActionResult> EscrowVnPayReturn([FromQuery] string vnp_ResponseCode, [FromQuery] string vnp_TxnRef, [FromQuery] string vnp_TransactionNo)
    {
        if (Guid.TryParseExact(vnp_TxnRef, "N", out var paymentId))
        {
            var payment = await _context.Payments.FindAsync(paymentId);
            if (payment != null)
            {
                var frontendUrl = _configuration["FrontendUrl"] ?? "http://localhost:5173";
                
                if (vnp_ResponseCode == "00") // Success
                {
                    payment.Status = 1; // 1 = Escrow Held
                    payment.TransactionNo = vnp_TransactionNo;
                    payment.PaymentDate = DateTime.UtcNow;
                    
                    if (payment.ScheduleId.HasValue)
                    {
                        var schedule = await _context.PaymentSchedules.FindAsync(payment.ScheduleId.Value);
                        if (schedule != null)
                        {
                            schedule.Status = 1; // Mark schedule as paid to Escrow
                        }
                    }
                    
                    await _context.SaveChangesAsync();
                    return Redirect($"{frontendUrl}/projects/{payment.ProjectId}");
                }
                else
                {
                    payment.Status = 99; // 99 = Failed
                    await _context.SaveChangesAsync();
                    return Redirect($"{frontendUrl}/projects/{payment.ProjectId}");
                }
            }
        }
        return BadRequest("Giao dịch không hợp lệ.");
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("request-disbursement/{scheduleId}")]
    public async Task<IActionResult> RequestDisbursement(Guid scheduleId)
    {
        var schedule = await _context.PaymentSchedules.Include(s => s.Project).ThenInclude(p => p.Customer).FirstOrDefaultAsync(s => s.ScheduleId == scheduleId);
        if (schedule == null) return NotFound("Schedule not found.");

        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null || schedule.Project.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only request disbursement for your own projects.");

        // We mark Status = 3 to indicate "Disbursement Requested"
        schedule.Status = 3;
        await _context.SaveChangesAsync();

        if (schedule.Project.Customer != null)
        {
            await _notificationService.SendNotificationAsync(
                schedule.Project.Customer.UserId,
                "Yêu cầu giải ngân",
                $"Nhà thầu vừa yêu cầu giải ngân cho đợt thanh toán '{schedule.PhaseName}' của dự án mã {schedule.Project.ProjectId.ToString().Substring(0, 8)}. Vui lòng kiểm tra và duyệt giải ngân.",
                "Escrow"
            );
        }

        return Ok(new { Message = "Disbursement requested successfully." });
    }

    // POST: api/escrow/release-by-schedule/{scheduleId}
    [HttpPost("release-by-schedule/{scheduleId}")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> ReleaseEscrowBySchedule(Guid scheduleId)
    {
        var payment = await _context.Payments
            .Include(p => p.Project)
            .FirstOrDefaultAsync(p => p.ScheduleId == scheduleId && p.Status == 1);

        if (payment == null) return NotFound("Payment for this schedule not found or not in Escrow.");
        
        return await ReleaseEscrow(payment.PaymentId);
    }

    // POST: api/escrow/{paymentId}/release
    [HttpPost("{paymentId}/release")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> ReleaseEscrow(Guid paymentId)
    {
        var payment = await _context.Payments
            .Include(p => p.Project)
            .FirstOrDefaultAsync(p => p.PaymentId == paymentId);

        if (payment == null) return NotFound("Payment not found.");
        if (payment.Status == 4) return BadRequest("Payment is currently disputed and frozen. You cannot release it.");
        if (payment.Status != 1) return BadRequest("Payment is not in Escrow Held status.");

        // Check if current user is the customer of the project
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null || payment.Project.CustomerId != customer.CustomerId)
        {
            return StatusCode(403, "You can only release funds for your own projects.");
        }

        // Release funds to Contractor
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.ContractorId == payment.Project.ContractorId);
        if (contractor == null) return BadRequest("Contractor not found.");

        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == contractor.UserId);
        if (wallet == null)
        {
            // Create wallet for contractor if it doesn't exist
            wallet = new Wallet { WalletId = Guid.NewGuid(), UserId = contractor.UserId, UserType = "Contractor", Balance = 0, CreatedAt = DateTime.UtcNow };
            _context.Wallets.Add(wallet);
        }

        // Calculate fee (e.g., 5% platform fee)
        decimal platformFeePercent = 5.0m;
        decimal feeAmount = payment.Amount * (platformFeePercent / 100m);
        decimal releaseAmount = payment.Amount - feeAmount;

        // Update Wallet Balance for Contractor
        wallet.Balance += releaseAmount;
        wallet.UpdatedAt = DateTime.UtcNow;

        // Record Transaction for Contractor
        _context.WalletTransactions.Add(new WalletTransaction
        {
            TransactionId = Guid.NewGuid(),
            WalletId = wallet.WalletId,
            Type = "EscrowRelease",
            Amount = releaseAmount,
            Description = $"Nhận giải ngân từ dự án {payment.ProjectId} (Đã trừ {platformFeePercent}% phí nền tảng)",
            CreatedAt = DateTime.UtcNow
        });

        // Track Platform Fee for Admin Wallet
        var adminWallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserType == "Admin");
        if (adminWallet == null)
        {
            var adminUser = await _context.Users.FirstOrDefaultAsync(u => u.Role == ProjectMarketThachCao.Domain.Enums.UserRole.Admin);
            if (adminUser != null)
            {
                adminWallet = new Wallet { WalletId = Guid.NewGuid(), UserId = adminUser.UserId, UserType = "Admin", Balance = 0, CreatedAt = DateTime.UtcNow };
                _context.Wallets.Add(adminWallet);
            }
        }

        if (adminWallet != null)
        {
            adminWallet.Balance += feeAmount;
            adminWallet.UpdatedAt = DateTime.UtcNow;
            _context.WalletTransactions.Add(new WalletTransaction
            {
                TransactionId = Guid.NewGuid(),
                WalletId = adminWallet.WalletId,
                Type = "PlatformFee",
                Amount = feeAmount,
                Description = $"Thu {platformFeePercent}% phí nền tảng từ dự án {payment.ProjectId}",
                CreatedAt = DateTime.UtcNow
            });
        }

        // Update Payment Status
        payment.Status = 2; // 2 = Released
        if (payment.ScheduleId.HasValue)
        {
            var schedule = await _context.PaymentSchedules.FindAsync(payment.ScheduleId.Value);
            if (schedule != null) schedule.Status = 2;
        }
        
        // Cập nhật trạng thái Project thành 3 (Hoàn thành) nếu tất cả các PaymentSchedules đã được Release (hoặc nếu không có Schedule)
        var allSchedules = await _context.PaymentSchedules.Where(s => s.ProjectId == payment.ProjectId).ToListAsync();
        if (!allSchedules.Any())
        {
            payment.Project.Status = 4; // Hoàn thành
            payment.Project.ProgressPercent = 100;
        }
        else
        {
            // Kiểm tra xem tất cả các Schedule đã có payment với Status = 2 chưa (tính cả payment hiện tại)
            var releasedPayments = await _context.Payments.Where(p => p.ProjectId == payment.ProjectId && p.Status == 2).Select(p => p.ScheduleId).ToListAsync();
            // Thêm payment hiện tại vào danh sách vì SaveChanges chưa gọi
            if (payment.ScheduleId.HasValue && !releasedPayments.Contains(payment.ScheduleId.Value))
            {
                releasedPayments.Add(payment.ScheduleId.Value);
            }
            
            bool allCompleted = allSchedules.All(s => releasedPayments.Contains(s.ScheduleId));
            if (allCompleted)
            {
                payment.Project.Status = 4;
                payment.Project.ProgressPercent = 100;
            }
        }

        await _context.SaveChangesAsync();

        if (contractor != null)
        {
            await _notificationService.SendNotificationAsync(
                contractor.UserId,
                "Tiền giải ngân đã về ví",
                $"Khách hàng vừa duyệt giải ngân {releaseAmount:N0} VNĐ cho dự án mã {payment.Project.ProjectId.ToString().Substring(0,8)}. Tiền đã được cộng vào số dư ví.",
                "Escrow"
            );
        }

        return Ok(new { Message = "Giải ngân thành công! Tiền đã được chuyển vào ví chủ thầu.", ReleasedAmount = releaseAmount });
    }
}
