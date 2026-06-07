using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;

namespace ProjectMarketThachCao.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class WalletsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public WalletsController(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    // GET: api/wallets/my-wallet
    [HttpGet("my-wallet")]
    public async Task<IActionResult> GetMyWallet()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var wallet = await _context.Wallets
            .FirstOrDefaultAsync(w => w.UserId == userId);

        if (wallet == null)
        {
            // Auto-create wallet if it doesn't exist for the user
            var userType = User.FindFirstValue(ClaimTypes.Role) ?? "Unknown";
            wallet = new Wallet
            {
                WalletId = Guid.NewGuid(),
                UserId = userId,
                UserType = userType,
                Balance = 0,
                CreatedAt = DateTime.UtcNow
            };
            _context.Wallets.Add(wallet);
            await _context.SaveChangesAsync();
        }

        var transactions = await _context.WalletTransactions
            .Where(t => t.WalletId == wallet.WalletId)
            .OrderByDescending(t => t.CreatedAt)
            .Take(20)
            .Select(t => new {
                t.TransactionId,
                t.Type,
                t.Amount,
                t.Description,
                t.CreatedAt
            })
            .ToListAsync();

        return Ok(new {
            walletId = wallet.WalletId,
            balance = wallet.Balance,
            transactions = transactions
        });
    }

    // GET: api/wallets/deposit (VNPAY Flow)
    [HttpPost("deposit")]
    public IActionResult Deposit([FromBody] DepositInput input)
    {
        // 1. Tạo Url thanh toán VNPay
        string vnp_Returnurl = _configuration["VNPAY:ReturnUrl"] ?? "https://localhost:7198/api/wallets/vnpay-return"; // Endpoint nhận kết quả
        string vnp_Url = _configuration["VNPAY:Url"] ?? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
        string vnp_TmnCode = _configuration["VNPAY:TmnCode"] ?? "TEST";
        string vnp_HashSecret = _configuration["VNPAY:HashSecret"] ?? "SECRET";

        // Logic tạo URL VNPay giả lập ở đây... (Cần thư viện VNPayLibrary)
        // Hiện tại trả về URL mô phỏng
        string paymentUrl = $"{vnp_Url}?amount={input.Amount}&txnRef={Guid.NewGuid()}";

        return Ok(new { PaymentUrl = paymentUrl });
    }


    // POST: api/wallets/create-deposit-url
    [HttpPost("create-deposit-url")]
    public async Task<IActionResult> CreateDepositUrl([FromBody] DepositInput input)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        if (input.Amount <= 0) return BadRequest("Amount must be greater than 0");

        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
        if (wallet == null)
        {
            var userType = User.FindFirstValue(ClaimTypes.Role) ?? "Unknown";
            wallet = new Wallet
            {
                WalletId = Guid.NewGuid(),
                UserId = userId,
                UserType = userType,
                Balance = 0,
                CreatedAt = DateTime.UtcNow
            };
            _context.Wallets.Add(wallet);
            await _context.SaveChangesAsync();
        }

        // We use WalletTransaction to keep track of PENDING deposits
        var transactionId = Guid.NewGuid();
        var pendingTransaction = new WalletTransaction
        {
            TransactionId = transactionId,
            WalletId = wallet.WalletId,
            Type = "PendingDeposit",
            Amount = input.Amount,
            Description = "Nạp tiền vào ví (Đang xử lý)",
            CreatedAt = DateTime.UtcNow
        };
        _context.WalletTransactions.Add(pendingTransaction);
        await _context.SaveChangesAsync();

        // VNPay Integration
        var vnp_TmnCode = _configuration["VN_Pay:VNP_TmnCode"];
        var vnp_HashSecret = _configuration["VN_Pay:VNP_HashSecret"];
        var vnp_Url = _configuration["VN_Pay:VNP_Url"];
        
        if (string.IsNullOrEmpty(vnp_TmnCode) || string.IsNullOrEmpty(vnp_HashSecret) || string.IsNullOrEmpty(vnp_Url))
        {
            return StatusCode(500, "VNPAY configuration is missing in appsettings.");
        }

        var vnp_ReturnUrl = $"{Request.Scheme}://{Request.Host}/api/wallets/vnpay-return";

        var vnpParams = new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            { "vnp_Version", "2.1.0" },
            { "vnp_Command", "pay" },
            { "vnp_TmnCode", vnp_TmnCode },
            { "vnp_Amount", ((long)(input.Amount * 100)).ToString() },
            { "vnp_CreateDate", DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss") },
            { "vnp_CurrCode", "VND" },
            { "vnp_IpAddr", HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1" },
            { "vnp_Locale", "vn" },
            { "vnp_OrderInfo", $"Nap tien vao vi {wallet.WalletId}" },
            { "vnp_OrderType", "other" },
            { "vnp_ReturnUrl", vnp_ReturnUrl },
            { "vnp_TxnRef", transactionId.ToString("N") }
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
        var keyBytes = System.Text.Encoding.UTF8.GetBytes(vnp_HashSecret);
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

        return Ok(new { TransactionId = transactionId, PaymentUrl = paymentUrl });
    }

    [AllowAnonymous]
    [HttpGet("vnpay-return")]
    public async Task<IActionResult> VnPayReturn([FromQuery] string vnp_ResponseCode, [FromQuery] string vnp_TxnRef, [FromQuery] string vnp_TransactionNo)
    {
        if (Guid.TryParseExact(vnp_TxnRef, "N", out var transactionId))
        {
            var transaction = await _context.WalletTransactions
                .Include(t => t.Wallet)
                .FirstOrDefaultAsync(t => t.TransactionId == transactionId);

            if (transaction != null && transaction.Type == "PendingDeposit")
            {
                if (vnp_ResponseCode == "00") // Success
                {
                    transaction.Type = "Deposit"; // Mark as completed deposit
                    transaction.Description = $"Nạp tiền thành công (Mã VNPay: {vnp_TransactionNo})";
                    transaction.UpdatedAt = DateTime.UtcNow;

                    // Add funds to wallet
                    transaction.Wallet.Balance += transaction.Amount;
                    transaction.Wallet.UpdatedAt = DateTime.UtcNow;

                    await _context.SaveChangesAsync();

                    return Content(@"
<html>
<body style='font-family: Arial; text-align: center; margin-top: 100px; color: green;'>
    <h2>🎉 NẠP TIỀN THÀNH CÔNG!</h2>
    <p>Cảm ơn quý khách đã nạp tiền vào ví phụ kiện thạch cao.</p>
    <p>Mã giao dịch VNPay: <b>" + vnp_TransactionNo + @"</b></p>
    <a href='http://192.168.1.4:5173/' style='display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px;'>Quay lại ứng dụng</a>
    <script>
        setTimeout(function() {
            window.location.href = 'http://192.168.1.4:5173/';
        }, 3000);
    </script>
</body>
</html>", "text/html", System.Text.Encoding.UTF8);
                }
                else
                {
                    transaction.Type = "FailedDeposit";
                    transaction.Description = "Giao dịch nạp tiền thất bại hoặc bị huỷ";
                    transaction.UpdatedAt = DateTime.UtcNow;
                    await _context.SaveChangesAsync();

                    return Content(@"
<html>
<body style='font-family: Arial; text-align: center; margin-top: 100px; color: red;'>
    <h2>❌ NẠP TIỀN THẤT BẠI!</h2>
    <p>Giao dịch nạp tiền đã bị huỷ hoặc có lỗi xảy ra.</p>
    <a href='http://192.168.1.4:5173/' style='display: inline-block; padding: 10px 20px; background-color: #ef4444; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px;'>Quay lại ứng dụng</a>
</body>
</html>", "text/html", System.Text.Encoding.UTF8);
                }
            }
        }
        return BadRequest("Invalid transaction.");
    }

    // POST: api/wallets/withdraw
    [HttpPost("withdraw")]
    public async Task<IActionResult> RequestWithdraw([FromBody] WithdrawInput input)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        if (input.Amount < 50000) return BadRequest("Số tiền rút tối thiểu là 50,000 VNĐ.");

        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
        if (wallet == null || wallet.Balance < input.Amount)
            return BadRequest("Số dư ví không đủ để rút tiền.");

        // Trừ tiền ngay lập tức để giữ chỗ (Pending)
        wallet.Balance -= input.Amount;
        wallet.UpdatedAt = DateTime.UtcNow;

        var trans = new WalletTransaction
        {
            TransactionId = Guid.NewGuid(),
            WalletId = wallet.WalletId,
            Type = "PendingWithdrawal",
            Amount = -input.Amount,
            Description = $"Yêu cầu rút tiền. NH: {input.BankName}, STK: {input.AccountNumber}, Tên: {input.AccountName}",
            CreatedAt = DateTime.UtcNow
        };
        _context.WalletTransactions.Add(trans);

        await _context.SaveChangesAsync();
        return Ok(new { Message = "Yêu cầu rút tiền đã được gửi. Vui lòng chờ Admin duyệt.", TransactionId = trans.TransactionId });
    }

    // POST: api/wallets/transactions/{id}/approve-withdrawal
    [HttpPost("transactions/{id:guid}/approve-withdrawal")]
    [Authorize(Roles = "Admin, ManageFinance")]
    public async Task<IActionResult> ApproveWithdrawal(Guid id)
    {
        var transaction = await _context.WalletTransactions.FindAsync(id);
        if (transaction == null || transaction.Type != "PendingWithdrawal")
            return BadRequest("Giao dịch không hợp lệ hoặc đã được xử lý.");

        // Admin đánh dấu là đã chuyển khoản thành công
        transaction.Type = "Withdrawal";
        transaction.Description = transaction.Description + " [ĐÃ CHUYỂN KHOẢN]";
        transaction.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(new { Message = "Đã xác nhận chuyển tiền thành công cho người dùng." });
    }

    // POST: api/wallets/transactions/{id}/reject-withdrawal
    [HttpPost("transactions/{id:guid}/reject-withdrawal")]
    [Authorize(Roles = "Admin, ManageFinance")]
    public async Task<IActionResult> RejectWithdrawal(Guid id)
    {
        var transaction = await _context.WalletTransactions
            .Include(t => t.Wallet)
            .FirstOrDefaultAsync(t => t.TransactionId == id);
            
        if (transaction == null || transaction.Type != "PendingWithdrawal")
            return BadRequest("Giao dịch không hợp lệ hoặc đã được xử lý.");

        // Hoàn lại tiền vào số dư ví (Amount đang là số âm, nên trừ đi số âm sẽ thành cộng)
        transaction.Wallet.Balance -= transaction.Amount;
        transaction.Wallet.UpdatedAt = DateTime.UtcNow;

        // Cập nhật trạng thái giao dịch
        transaction.Type = "RejectedWithdrawal";
        transaction.Description = transaction.Description + " [ĐÃ TỪ CHỐI]";
        transaction.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(new { Message = "Đã từ chối lệnh rút tiền và hoàn tiền vào ví người dùng." });
    }
}

public class DepositInput
{
    public decimal Amount { get; set; }
}

public class WithdrawInput
{
    public decimal Amount { get; set; }
    public string BankName { get; set; } = string.Empty;
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
}
