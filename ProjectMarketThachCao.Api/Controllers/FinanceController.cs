using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System;
using System.Security.Claims;
using System.Text;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/finance")]
public class FinanceController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public FinanceController(ApplicationDbContext context)
    {
        _context = context;
    }

    // --- PAYMENT SCHEDULES ---

    [Authorize(Roles = "Contractor")]
    [HttpPost("schedules")]
    public async Task<IActionResult> CreateSchedule([FromBody] PaymentScheduleInput model)
    {
        var project = await _context.Projects.FindAsync(model.ProjectId);
        if (project == null) return NotFound("Project not found.");

        var schedule = new PaymentSchedule
        {
            ScheduleId = Guid.NewGuid(),
            ProjectId = model.ProjectId,
            PhaseName = model.PhaseName,
            Amount = model.Amount,
            DueDate = model.DueDate,
            Status = 1, // 1: Unpaid
            CreatedAt = DateTime.UtcNow
        };

        _context.PaymentSchedules.Add(schedule);
        await _context.SaveChangesAsync();
        return Ok(schedule);
    }

    [Authorize]
    [HttpGet("projects/{projectId}/schedules")]
    public async Task<IActionResult> GetSchedules(Guid projectId)
    {
        var schedules = await _context.PaymentSchedules
            .Where(s => s.ProjectId == projectId && !s.IsDeleted)
            .OrderBy(s => s.DueDate)
            .Select(s => new
            {
                s.ScheduleId,
                s.PhaseName,
                s.Amount,
                s.DueDate,
                s.Status
            })
            .ToListAsync();

        return Ok(schedules);
    }

    // --- PAYMENTS ---

    [Authorize]
    [HttpPost("payments")]
    public async Task<IActionResult> MakePayment([FromBody] PaymentInputModel model)
    {
        var project = await _context.Projects.FindAsync(model.ProjectId);
        if (project == null) return NotFound("Project not found.");

        var payment = new Payment
        {
            PaymentId = Guid.NewGuid(),
            ProjectId = model.ProjectId,
            ScheduleId = model.ScheduleId,
            Amount = model.Amount,
            PaymentDate = DateTime.UtcNow,
            PaymentMethod = model.PaymentMethod,
            TransactionNo = model.TransactionNo,
            Status = 2, // 2: Success
            CreatedAt = DateTime.UtcNow
        };

        _context.Payments.Add(payment);

        if (model.ScheduleId.HasValue)
        {
            var schedule = await _context.PaymentSchedules.FindAsync(model.ScheduleId.Value);
            if (schedule != null)
            {
                schedule.Status = 3; // 3: Paid
                schedule.UpdatedAt = DateTime.UtcNow;
            }
        }

        var statistic = await _context.ContractorStatistics.FindAsync(project.ContractorId);
        if (statistic != null)
        {
            statistic.TotalRevenue += model.Amount;
            statistic.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            var newStat = new ContractorStatistic
            {
                ContractorId = project.ContractorId,
                TotalRevenue = model.Amount,
                UpdatedAt = DateTime.UtcNow
            };
            _context.ContractorStatistics.Add(newStat);
        }

        await _context.SaveChangesAsync();
        return Ok(payment);
    }

    [Authorize]
    [HttpGet("projects/{projectId}/payments")]
    public async Task<IActionResult> GetPayments(Guid projectId)
    {
        var payments = await _context.Payments
            .Where(p => p.ProjectId == projectId && !p.IsDeleted)
            .OrderByDescending(p => p.PaymentDate)
            .Select(p => new
            {
                p.PaymentId,
                p.ScheduleId,
                PhaseName = p.PaymentSchedule != null ? p.PaymentSchedule.PhaseName : "Direct/Ad-hoc Payment",
                p.Amount,
                p.PaymentDate,
                p.PaymentMethod,
                p.TransactionNo,
                p.Status
            })
            .ToListAsync();

        return Ok(payments);
    }

    [HttpPost("payments/callback")]
    [HttpPost("vnpay-ipn")]
    public async Task<IActionResult> GatewayCallback([FromBody] PaymentCallbackInput model)
    {
        var payment = await _context.Payments.FindAsync(model.PaymentId);
        if (payment == null) return NotFound("Payment record not found.");

        if (payment.Status == 2) return Ok("Payment already completed.");

        if (model.Success)
        {
            payment.Status = 2; // Success
            payment.PaymentDate = DateTime.UtcNow;
            payment.TransactionNo = model.TransactionNo;
            payment.UpdatedAt = DateTime.UtcNow;

            if (payment.ScheduleId.HasValue)
            {
                var schedule = await _context.PaymentSchedules.FindAsync(payment.ScheduleId.Value);
                if (schedule != null)
                {
                    schedule.Status = 3; // Paid
                    schedule.UpdatedAt = DateTime.UtcNow;
                }
            }

            var project = await _context.Projects.FindAsync(payment.ProjectId);
            if (project != null)
            {
                var statistic = await _context.ContractorStatistics.FindAsync(project.ContractorId);
                if (statistic != null)
                {
                    statistic.TotalRevenue += payment.Amount;
                    statistic.UpdatedAt = DateTime.UtcNow;
                }
                else
                {
                    var newStat = new ContractorStatistic
                    {
                        ContractorId = project.ContractorId,
                        TotalRevenue = payment.Amount,
                        UpdatedAt = DateTime.UtcNow
                    };
                    _context.ContractorStatistics.Add(newStat);
                }
            }
        }
        else
        {
            payment.Status = 3; // Failed
            payment.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
        return Ok("Callback handled successfully.");
    }

    [Authorize(Roles = "Contractor,Admin")]
    [HttpPost("payments/{paymentId}/refund")]
    public async Task<IActionResult> RefundPayment(Guid paymentId)
    {
        var payment = await _context.Payments.FindAsync(paymentId);
        if (payment == null || payment.IsDeleted) return NotFound("Payment not found.");

        if (payment.Status != 2) return BadRequest("Only successful payments can be refunded.");

        payment.Status = 4; // 4: Refunded
        payment.UpdatedAt = DateTime.UtcNow;

        var project = await _context.Projects.FindAsync(payment.ProjectId);
        if (project != null)
        {
            var statistic = await _context.ContractorStatistics.FindAsync(project.ContractorId);
            if (statistic != null)
            {
                statistic.TotalRevenue = Math.Max(0, statistic.TotalRevenue - payment.Amount);
                statistic.UpdatedAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync();
        return Ok("Payment refunded successfully. Amount deducted from contractor statistics.");
    }

    [Authorize]
    [HttpGet("projects/{projectId}/export-invoice")]
    public async Task<IActionResult> ExportInvoice(Guid projectId)
    {
        var project = await _context.Projects
            .Include(p => p.Contract)
            .FirstOrDefaultAsync(p => p.ProjectId == projectId && !p.IsDeleted);

        if (project == null) return NotFound("Project not found.");

        var customer = await _context.Customers.Include(c => c.User).FirstOrDefaultAsync(c => c.CustomerId == project.CustomerId);
        var contractor = await _context.Contractors.Include(c => c.User).FirstOrDefaultAsync(c => c.ContractorId == project.ContractorId);

        var payments = await _context.Payments
            .Where(p => p.ProjectId == projectId && p.Status == 2 && !p.IsDeleted)
            .ToListAsync();

        var totalPaid = payments.Sum(p => p.Amount);
        var customerName = customer?.User?.FullName ?? "Khach hang";
        var contractorName = contractor?.CompanyName ?? contractor?.User?.FullName ?? "Nha thau";

        var invoiceNo = "INV-" + project.ProjectId.ToString().Substring(0, 8).ToUpper();

        var invoiceHtml = $@"
================================================================================
                               PHIEU THU / HOA DON
================================================================================
                               So hoa don: {invoiceNo}
                               Ngay lap: {DateTime.UtcNow:dd/MM/yyyy}

THONG TIN KHACH HANG (BEN A):
- Ong/Ba: {customerName}
- Dien thoai: {customer?.User?.Phone ?? "Chua cap nhat"}

THONG TIN NHA THAU THACH CAO (BEN B):
- Nha thau: {contractorName}
- Dien thoai: {contractor?.User?.Phone ?? "Chua cap nhat"}

CHI TIET CAC KHOAN THANH TOAN DA NHAN:
--------------------------------------------------------------------------------
STT   Ngay tra      Phuong thuc   Ma GD            So tien
--------------------------------------------------------------------------------";

        int count = 1;
        foreach (var p in payments)
        {
            invoiceHtml += $"\n{count,-5} {p.PaymentDate?.ToString("dd/MM/yyyy"),-13} {p.PaymentMethod,-13} {p.TransactionNo,-16} {p.Amount:N0} VND";
            count++;
        }

        invoiceHtml += $@"
--------------------------------------------------------------------------------
TONG CONG DA THANH TOAN: {totalPaid:N0} VND

Cam on quy khach da tin tuong va su dung dich vu thi cong thach cao cua he thong!
";
        var bytes = Encoding.UTF8.GetBytes(invoiceHtml);
        return File(bytes, "application/pdf", $"HoaDon_{invoiceNo}.pdf");
    }

    [Authorize]
    [HttpPost("payments/create-url")]
    public async Task<IActionResult> CreateVnPayUrl([FromBody] CreateVnPayUrlInput model)
    {
        var schedule = await _context.PaymentSchedules.FindAsync(model.ScheduleId);
        if (schedule == null || schedule.IsDeleted) return NotFound("Payment schedule not found.");

        var paymentId = Guid.NewGuid();

        var payment = new Payment
        {
            PaymentId = paymentId,
            ProjectId = schedule.ProjectId,
            ScheduleId = schedule.ScheduleId,
            Amount = model.Amount,
            PaymentMethod = "VNPay",
            Status = 1, // 1: Pending
            CreatedAt = DateTime.UtcNow
        };
        _context.Payments.Add(payment);
        await _context.SaveChangesAsync();

        var vnp_TmnCode = "2IB77C92";
        var vnp_HashSecret = "CR3O1QH0IWNPMSGHCPGDYMI17LX01DQ2";
        var vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
        var vnp_ReturnUrl = "http://localhost:5206/api/finance/payments/vnpay-return";

        var vnpParams = new SortedDictionary<string, string>(StringComparer.Ordinal);
        vnpParams.Add("vnp_Version", "2.1.0");
        vnpParams.Add("vnp_Command", "pay");
        vnpParams.Add("vnp_TmnCode", vnp_TmnCode);
        vnpParams.Add("vnp_Amount", ((long)(model.Amount * 100)).ToString());
        vnpParams.Add("vnp_CreateDate", DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss")); // GMT+7
        vnpParams.Add("vnp_CurrCode", "VND");
        vnpParams.Add("vnp_IpAddr", HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1");
        vnpParams.Add("vnp_Locale", "vn");
        vnpParams.Add("vnp_OrderInfo", model.OrderInfo ?? $"Thanh toan tam ung 30% cho Vinh Tuong");
        vnpParams.Add("vnp_OrderType", "other");
        vnpParams.Add("vnp_ReturnUrl", vnp_ReturnUrl);
        vnpParams.Add("vnp_TxnRef", paymentId.ToString("N"));

        var rawDataBuilder = new StringBuilder();
        var queryBuilder = new StringBuilder();
        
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

        var rawData = rawDataBuilder.ToString();
        var secureHash = GetHmacSha512(vnp_HashSecret, rawData);

        var paymentUrl = vnp_Url + "?" + queryBuilder.ToString() + "&vnp_SecureHash=" + secureHash;

        return Ok(new { PaymentId = paymentId, PaymentUrl = paymentUrl });
    }

    [HttpGet("payments/vnpay-return")]
    public async Task<IActionResult> VnPayReturn([FromQuery] string vnp_ResponseCode, [FromQuery] string vnp_TxnRef, [FromQuery] string vnp_TransactionNo)
    {
        if (Guid.TryParseExact(vnp_TxnRef, "N", out var paymentId))
        {
            var payment = await _context.Payments.FindAsync(paymentId);
            if (payment != null)
            {
                if (vnp_ResponseCode == "00") // Success
                {
                    payment.Status = 2; // Success
                    payment.PaymentDate = DateTime.UtcNow;
                    payment.TransactionNo = vnp_TransactionNo;
                    payment.UpdatedAt = DateTime.UtcNow;

                    if (payment.ScheduleId.HasValue)
                    {
                        var schedule = await _context.PaymentSchedules.FindAsync(payment.ScheduleId.Value);
                        if (schedule != null)
                        {
                            schedule.Status = 3; // Paid
                            schedule.UpdatedAt = DateTime.UtcNow;
                        }
                    }

                    var project = await _context.Projects.FindAsync(payment.ProjectId);
                    if (project != null)
                    {
                        var statistic = await _context.ContractorStatistics.FindAsync(project.ContractorId);
                        if (statistic != null)
                        {
                            statistic.TotalRevenue += payment.Amount;
                            statistic.UpdatedAt = DateTime.UtcNow;
                        }
                        else
                        {
                            var newStat = new ContractorStatistic
                            {
                                ContractorId = project.ContractorId,
                                TotalRevenue = payment.Amount,
                                UpdatedAt = DateTime.UtcNow
                            };
                            _context.ContractorStatistics.Add(newStat);
                        }
                    }

                    await _context.SaveChangesAsync();

                    return Content(@"
<html>
<head>
    <title>Thanh toan thanh cong</title>
    <meta charset='utf-8'>
</head>
<body style='font-family: Arial; text-align: center; margin-top: 100px; color: green;'>
    <h2>🎉 THANH TOÁN THÀNH CÔNG!</h2>
    <p>Cảm ơn quý khách đã thanh toán đợt thầu thạch cao.</p>
    <p>Mã giao dịch VNPay: <b>" + vnp_TransactionNo + @"</b></p>
    <a href='#' style='color: blue; text-decoration: none;'>Quay lại ứng dụng</a>
</body>
</html>", "text/html", Encoding.UTF8);
                }
                else
                {
                    payment.Status = 3; // Failed
                    payment.UpdatedAt = DateTime.UtcNow;
                    await _context.SaveChangesAsync();
                }
            }
        }

        return Content(@"
<html>
<head>
    <title>Thanh toan that bai</title>
    <meta charset='utf-8'>
</head>
<body style='font-family: Arial; text-align: center; margin-top: 100px; color: red;'>
    <h2>❌ THANH TOÁN THẤT BẠI</h2>
    <p>Giao dịch của quý khách đã bị hủy hoặc không thành công.</p>
    <a href='#' style='color: blue; text-decoration: none;'>Quay lại ứng dụng</a>
</body>
</html>", "text/html", Encoding.UTF8);
    }

    private string GetHmacSha512(string secretKey, string inputData)
    {
        var keyBytes = Encoding.UTF8.GetBytes(secretKey);
        var inputBytes = Encoding.UTF8.GetBytes(inputData);
        using (var hmac = new System.Security.Cryptography.HMACSHA512(keyBytes))
        {
            var hashBytes = hmac.ComputeHash(inputBytes);
            var sb = new StringBuilder();
            foreach (var b in hashBytes)
            {
                sb.Append(b.ToString("x2"));
            }
            return sb.ToString();
        }
    }
}

public class PaymentScheduleInput
{
    public Guid ProjectId { get; set; }
    public string PhaseName { get; set; } = null!;
    public decimal Amount { get; set; }
    public DateTime? DueDate { get; set; }
}

public class PaymentInputModel
{
    public Guid ProjectId { get; set; }
    public Guid? ScheduleId { get; set; }
    public decimal Amount { get; set; }
    public string? PaymentMethod { get; set; }
    public string? TransactionNo { get; set; }
}

public class PaymentCallbackInput
{
    public Guid PaymentId { get; set; }
    public bool Success { get; set; }
    public string? TransactionNo { get; set; }
}

public class CreateVnPayUrlInput
{
    public Guid ScheduleId { get; set; }
    public decimal Amount { get; set; }
    public string? OrderInfo { get; set; }
}
