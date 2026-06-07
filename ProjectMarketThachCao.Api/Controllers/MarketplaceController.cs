using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using ProjectMarketThachCao.Api.Services;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/marketplace")]
public class MarketplaceController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public MarketplaceController(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    // --- CUSTOMER REQUESTS ---

    [Authorize(Roles = "Customer")]
    [HttpGet("my-requests")]
    public async Task<IActionResult> GetMyRequests([FromQuery] int pageIndex = 1, [FromQuery] int pageSize = 20)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return BadRequest("Customer profile not found.");

        var query = _context.CustomerRequests.Where(r => r.CustomerId == customer.CustomerId && !r.IsDeleted);

        var totalCount = await query.CountAsync();
        var requests = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new { TotalCount = totalCount, PageIndex = pageIndex, PageSize = pageSize, Items = requests });
    }

    [Authorize(Roles = "Customer")]
    [HttpPost("requests")]
    public async Task<IActionResult> CreateRequest([FromBody] CustomerRequest model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();

        var userId = Guid.Parse(userIdString);
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return BadRequest("Customer profile not found.");

        model.RequestId = Guid.NewGuid();
        model.CustomerId = customer.CustomerId;
        model.CreatedAt = DateTime.UtcNow;
        model.Status = 1; // 1: Open

        _context.CustomerRequests.Add(model);

        // --- DIRECT HIRE LOGIC ---
        if (model.TargetContractorId.HasValue)
        {
            var lead = new Lead
            {
                LeadId = Guid.NewGuid(),
                RequestId = model.RequestId,
                ContractorId = model.TargetContractorId.Value,
                Status = 0, // 0 = New/Unprocessed
                AssignedDate = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            };
            _context.Leads.Add(lead);

            // Bắn notification cho thợ được chỉ định
            var contractorUser = await _context.Contractors
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.ContractorId == model.TargetContractorId.Value);

            if (contractorUser != null)
            {
                await _notificationService.SendNotificationAsync(
                    contractorUser.UserId,
                    "Bạn nhận được 1 dự án chỉ định thầu!",
                    $"Khách hàng {customer.User?.FullName ?? "vừa"} đã chỉ định trực tiếp bạn cho dự án: {model.Title}",
                    "DirectHire"
                );
            }
        }
        else
        {
            // --- AI MATCHING & NOTIFICATION LOGIC (Phase 4) ---
            if (!string.IsNullOrEmpty(model.ProvinceCode))
            {
                var matchedContractors = await _context.Contractors
                    .Where(c => c.ProvinceCode == model.ProvinceCode)
                    .Select(c => c.UserId)
                    .ToListAsync();

                foreach (var contractorUserId in matchedContractors)
                {
                    await _notificationService.SendNotificationAsync(
                        contractorUserId,
                        "Có dự án mới ở khu vực của bạn!",
                        $"Dự án '{model.Title}' vừa được đăng tải. Hãy nhanh tay Mua Lead để nhận thông tin khách hàng.",
                        "NewPublicRequest"
                    );
                }
            }
        }

        await _context.SaveChangesAsync();
        return Ok(model);
    }

    [HttpGet("requests")]
    public async Task<IActionResult> GetRequests([FromQuery] byte? status, [FromQuery] string? provinceCode, [FromQuery] int pageIndex = 1, [FromQuery] int pageSize = 20)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        Guid? currentUserId = userIdString != null ? Guid.Parse(userIdString) : null;
        Guid? currentContractorId = null;

        if (currentUserId.HasValue)
        {
            var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == currentUserId.Value);
            if (contractor != null) currentContractorId = contractor.ContractorId;
        }

        // Chỉ lấy những Request công khai (TargetContractorId == null)
        var query = _context.CustomerRequests.Where(r => !r.IsDeleted && r.TargetContractorId == null);

        if (status.HasValue)
            query = query.Where(r => r.Status == status.Value);

        if (!string.IsNullOrEmpty(provinceCode))
            query = query.Where(r => r.ProvinceCode == provinceCode);

        var totalCount = await query.CountAsync();
        var requests = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .Select(r => new
            {
                r.RequestId,
                r.Title,
                r.Description,
                r.Area,
                r.Budget,
                r.ProvinceCode,
                r.DistrictCode,
                r.WardCode,
                r.StreetAddress,
                r.Status,
                r.CreatedAt,
                IsBought = currentContractorId.HasValue && _context.Leads.Any(l => l.RequestId == r.RequestId && l.ContractorId == currentContractorId.Value && !l.IsDeleted)
            })
            .ToListAsync();

        return Ok(new { TotalCount = totalCount, PageIndex = pageIndex, PageSize = pageSize, Items = requests });
    }

    // --- BUY LEAD (Phase 4) ---
    [Authorize(Roles = "Contractor")]
    [HttpPost("requests/{id:guid}/buy")]
    public async Task<IActionResult> BuyLead(Guid id)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var request = await _context.CustomerRequests.FirstOrDefaultAsync(r => r.RequestId == id && !r.IsDeleted);
        if (request == null) return NotFound("Request not found.");

        if (request.TargetContractorId != null)
            return BadRequest("This request is a direct hire and cannot be bought.");

        // Check if already bought
        var existingLead = await _context.Leads.FirstOrDefaultAsync(l => l.RequestId == id && l.ContractorId == contractor.ContractorId);
        if (existingLead != null) return BadRequest("You already own this lead.");

        // Check wallet
        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
        if (wallet == null || wallet.Balance < 50000)
            return BadRequest("Insufficient balance. You need at least 50,000 VNĐ to buy this lead.");

        // Deduct money
        wallet.Balance -= 50000;
        var trans = new WalletTransaction
        {
            TransactionId = Guid.NewGuid(),
            WalletId = wallet.WalletId,
            Amount = -50000,
            Type = "BuyLead",
            Description = $"Buy lead for request {request.Title}",
            CreatedAt = DateTime.UtcNow
        };
        _context.WalletTransactions.Add(trans);

        // Create Lead
        var lead = new Lead
        {
            LeadId = Guid.NewGuid(),
            RequestId = id,
            ContractorId = contractor.ContractorId,
            Status = 0, // New
            AssignedDate = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow
        };
        _context.Leads.Add(lead);

        // Bắn Notification cho Khách hàng
        var customer = await _context.Customers.Include(c => c.User).FirstOrDefaultAsync(c => c.CustomerId == request.CustomerId);
        if (customer != null)
        {
            await _notificationService.SendNotificationAsync(
                customer.UserId,
                "Có thợ vừa nhận dự án của bạn",
                $"Nhà thầu {contractor.CompanyName ?? "Một nhà thầu"} vừa tiếp nhận dự án '{request.Title}'.",
                "LeadBought"
            );
        }

        await _context.SaveChangesAsync();
        return Ok(new { Message = "Lead purchased successfully", LeadId = lead.LeadId });
    }

    // --- CRM LEADS ---

    [Authorize(Roles = "Contractor")]
    [HttpGet("leads")]
    public async Task<IActionResult> GetLeads([FromQuery] int pageIndex = 1, [FromQuery] int pageSize = 20)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();

        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var query = _context.Leads
            .Include(l => l.CustomerRequest)
            .Where(l => l.ContractorId == contractor.ContractorId && !l.IsDeleted);

        var totalCount = await query.CountAsync();
        var leads = await query
            .OrderByDescending(l => l.AssignedDate)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .Select(l => new
            {
                l.LeadId,
                l.RequestId,
                RequestTitle = l.CustomerRequest.Title,
                RequestDescription = l.CustomerRequest.Description,
                CustomerName = l.CustomerRequest.Customer.User.FullName,
                CustomerPhone = l.CustomerRequest.Customer.User.Phone,
                CustomerAddress = l.CustomerRequest.StreetAddress + " (" + l.CustomerRequest.ProvinceCode + ")",
                l.Status,
                l.AssignedDate,
                l.RefundStatus,
                l.RefundReason,
                l.AdminRefundNote
            })
            .ToListAsync();

        return Ok(new { TotalCount = totalCount, PageIndex = pageIndex, PageSize = pageSize, Items = leads });
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("leads/{leadId}/activities")]
    public async Task<IActionResult> AddActivity(Guid leadId, [FromBody] LeadActivityInput model)
    {
        var lead = await _context.Leads.FindAsync(leadId);
        if (lead == null) return NotFound("Lead not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null || lead.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only add activities to your own leads.");

        var activity = new LeadActivity
        {
            ActivityId = Guid.NewGuid(),
            LeadId = leadId,
            ActivityType = model.ActivityType,
            Note = model.Note,
            CreatedAt = DateTime.UtcNow
        };

        _context.LeadActivities.Add(activity);
        await _context.SaveChangesAsync();
        return Ok(activity);
    }

    // --- QUOTATIONS ---

    [Authorize(Roles = "Contractor")]
    [HttpPost("quotes")]
    public async Task<IActionResult> SubmitQuote([FromBody] QuoteInput model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();

        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        if (!contractor.Verified) return StatusCode(403, "Tài khoản của bạn chưa được xác thực (KYC). Vui lòng đợi Admin duyệt hồ sơ trước khi báo giá.");



        var request = await _context.CustomerRequests.FindAsync(model.RequestId);
        if (request == null) return BadRequest("Customer Request not found.");

        if (request.TargetContractorId.HasValue && request.TargetContractorId.Value != contractor.ContractorId)
            return BadRequest("This request is a direct hire for another contractor.");

        var quote = new Quote
        {
            QuoteId = Guid.NewGuid(),
            RequestId = model.RequestId,
            ContractorId = contractor.ContractorId,
            TotalAmount = model.TotalAmount,
            ValidUntil = model.ValidUntil,
            Status = 1, // 1: Pending
            CreatedAt = DateTime.UtcNow
        };

        foreach (var item in model.Items)
        {
            quote.QuoteItems.Add(new QuoteItem
            {
                QuoteItemId = Guid.NewGuid(),
                QuoteId = quote.QuoteId,
                ItemName = item.ItemName,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                Amount = item.Quantity * item.UnitPrice
            });
        }

        _context.Quotes.Add(quote);

        if (model.InternalEstimate != null)
        {
            var estimate = new InternalEstimate
            {
                EstimateId = Guid.NewGuid(),
                QuoteId = quote.QuoteId,
                ConstructionTypeId = model.InternalEstimate.ConstructionTypeId,
                TotalArea = model.InternalEstimate.TotalArea,
                WastagePercent = model.InternalEstimate.WastagePercent,
                TotalMaterialCost = model.InternalEstimate.TotalMaterialCost,
                LaborCost = model.InternalEstimate.LaborCost,
                ExpectedProfit = model.InternalEstimate.ExpectedProfit,
                CreatedAt = DateTime.UtcNow
            };

            foreach (var estItem in model.InternalEstimate.Items)
            {
                estimate.Items.Add(new InternalEstimateItem
                {
                    EstimateItemId = Guid.NewGuid(),
                    EstimateId = estimate.EstimateId,
                    MaterialId = estItem.MaterialId,
                    QuantityCalculated = estItem.QuantityCalculated,
                    UnitPrice = estItem.UnitPrice,
                    TotalPrice = estItem.TotalPrice
                });
            }

            _context.InternalEstimates.Add(estimate);
        }

        // Update Lead status to 1 (Quoted)
        var lead = await _context.Leads.FirstOrDefaultAsync(l => l.RequestId == model.RequestId && l.ContractorId == contractor.ContractorId);
        if (lead != null)
        {
            lead.Status = 1;
        }

        await _context.SaveChangesAsync();

        var customerUser = await _context.Customers.Where(c => c.CustomerId == request.CustomerId).Select(c => c.UserId).FirstOrDefaultAsync();
        if(customerUser != Guid.Empty) {
           await _notificationService.SendNotificationAsync(
               customerUser, 
               "Có báo giá mới", 
               $"Nhà thầu {contractor.CompanyName ?? "Một nhà thầu"} vừa gửi báo giá cho dự án: {request.Title}",
               "Quote"
           );
        }

        return Ok(quote);
    }

    [Authorize]
    [HttpGet("quotes/{requestId}")]
    public async Task<IActionResult> GetQuotesForRequest(Guid requestId)
    {
        var quotes = await _context.Quotes
            .Include(q => q.QuoteItems)
            .Include(q => q.Contractor)
            .Include(q => q.CustomerRequest)
                .ThenInclude(cr => cr.Customer)
            .Where(q => q.RequestId == requestId && !q.IsDeleted)
            .Select(q => new
            {
                q.QuoteId,
                q.ContractorId,
                ContractorUserId = q.Contractor.UserId,
                CustomerUserId = q.CustomerRequest.Customer.UserId,
                ContractorName = q.Contractor.CompanyName,
                q.TotalAmount,
                q.ValidUntil,
                q.Status,
                q.CreatedAt,
                Rating = q.Contractor.Rating,
                PriorityScore = _context.ContractorSubscriptions
                    .Where(s => s.ContractorId == q.ContractorId && s.Status == 1 && s.EndDate > DateTime.UtcNow && !s.IsDeleted)
                    .Select(s => (int?)s.Package.PriorityScore)
                    .OrderByDescending(s => s)
                    .FirstOrDefault() ?? 0,
                TotalPortfolios = _context.PortfolioProjects.Count(p => p.ContractorId == q.ContractorId && !p.IsDeleted),
                RecentPortfolios = _context.PortfolioProjects
                    .Where(p => p.ContractorId == q.ContractorId && !p.IsDeleted)
                    .OrderByDescending(p => p.CreatedAt)
                    .Take(3)
                    .Select(p => new
                    {
                        p.PortfolioId,
                        p.Title,
                        CoverImage = _context.PortfolioImages.Where(i => i.PortfolioId == p.PortfolioId && i.IsCover).Select(i => i.ImageUrl).FirstOrDefault()
                    }).ToList(),
                Items = q.QuoteItems.Select(i => new
                {
                    i.ItemName,
                    i.Quantity,
                    i.UnitPrice,
                    i.Amount
                })
            })
            .OrderByDescending(x => x.PriorityScore)
            .ThenByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(quotes);
    }

    [Authorize(Roles = "Contractor")]
    [HttpGet("quotes/my-quotes")]
    public async Task<IActionResult> GetMyQuotes()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var quotes = await _context.Quotes
            .Include(q => q.CustomerRequest)
            .Include(q => q.QuoteItems)
            .Where(q => q.ContractorId == contractor.ContractorId && !q.IsDeleted)
            .OrderByDescending(q => q.CreatedAt)
            .Select(q => new
            {
                q.QuoteId,
                q.RequestId,
                RequestTitle = q.CustomerRequest.Title,
                q.TotalAmount,
                q.ValidUntil,
                q.Status,
                q.CreatedAt,
                HasContract = _context.Contracts.Any(c => c.QuoteId == q.QuoteId),
                Items = q.QuoteItems.Select(qi => new
                {
                    qi.ItemName,
                    qi.Quantity,
                    qi.UnitPrice,
                    qi.Amount
                })
            })
            .ToListAsync();

        return Ok(quotes);
    }

    [Authorize(Roles = "Customer")]
    [HttpPost("quotes/{quoteId}/status")]
    public async Task<IActionResult> UpdateQuoteStatus(Guid quoteId, [FromBody] UpdateStatusInput model)
    {
        var quote = await _context.Quotes.FindAsync(quoteId);
        if (quote == null) return NotFound("Quote not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return StatusCode(403, "Bạn không phải là Khách hàng.");

        var request = await _context.CustomerRequests.FindAsync(quote.RequestId);
        if (request == null || request.CustomerId != customer.CustomerId)
            return StatusCode(403, "You can only update quotes for your own requests.");

        quote.Status = model.Status;
        quote.UpdatedAt = DateTime.UtcNow;

        if (model.Status == 2) // Approved
        {
            var others = await _context.Quotes
                .Where(q => q.RequestId == quote.RequestId && q.QuoteId != quoteId && q.Status == 1)
                .ToListAsync();
            foreach (var q in others)
            {
                q.Status = 3; // Rejected
                var otherLead = await _context.Leads.FirstOrDefaultAsync(l => l.RequestId == q.RequestId && l.ContractorId == q.ContractorId);
                if (otherLead != null) otherLead.Status = 3; // Rejected
            }

            if (request != null)
            {
                request.Status = 2; // 2: Assigned
            }
            
            var lead = await _context.Leads.FirstOrDefaultAsync(l => l.RequestId == quote.RequestId && l.ContractorId == quote.ContractorId);
            if (lead != null) lead.Status = 2; // Approved
        }
        else if (model.Status == 3) // Rejected directly
        {
            var lead = await _context.Leads.FirstOrDefaultAsync(l => l.RequestId == quote.RequestId && l.ContractorId == quote.ContractorId);
            if (lead != null) lead.Status = 3; // Rejected
        }

        await _context.SaveChangesAsync();

        var contractorUser = await _context.Contractors.Where(c => c.ContractorId == quote.ContractorId).Select(c => c.UserId).FirstOrDefaultAsync();
        if(contractorUser != Guid.Empty) {
            if (model.Status == 2) {
                await _notificationService.SendNotificationAsync(
                    contractorUser, 
                    "Báo giá được chấp nhận!", 
                    $"Khách hàng đã chấp nhận báo giá của bạn cho dự án: {request.Title}. Hãy tiến hành ký Hợp Đồng.",
                    "Quote"
                );
            } else if (model.Status == 3) {
                await _notificationService.SendNotificationAsync(
                    contractorUser, 
                    "Báo giá bị từ chối", 
                    $"Khách hàng đã từ chối báo giá của bạn cho dự án: {request.Title}.",
                    "Quote"
                );
            }
        }

        return Ok("Quote status updated successfully.");
    }

    [Authorize(Roles = "Customer")]
    [HttpPut("requests/{requestId}")]
    public async Task<IActionResult> ModifyRequest(Guid requestId, [FromBody] ModifyCustomerRequestInput model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return BadRequest("Customer profile not found.");

        var request = await _context.CustomerRequests.FindAsync(requestId);
        if (request == null || request.IsDeleted) return NotFound("Request not found.");

        if (request.CustomerId != customer.CustomerId)
            return StatusCode(403, "You can only modify your own requests.");

        if (request.Status != 1) // 1: Open
            return BadRequest("Only open requests can be modified.");

        request.Title = model.Title;
        request.Description = model.Description;
        request.Area = model.Area;
        request.Budget = model.Budget;
        request.ProvinceCode = model.ProvinceCode;
        request.DistrictCode = model.DistrictCode;
        request.WardCode = model.WardCode;
        request.StreetAddress = model.StreetAddress;
        request.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(request);
    }

    [Authorize(Roles = "Customer")]
    [HttpDelete("requests/{requestId}")]
    public async Task<IActionResult> DeleteRequest(Guid requestId)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return BadRequest("Customer profile not found.");

        var request = await _context.CustomerRequests.FindAsync(requestId);
        if (request == null || request.IsDeleted) return NotFound("Request not found.");

        if (request.CustomerId != customer.CustomerId)
            return StatusCode(403, "You can only cancel your own requests.");

        request.IsDeleted = true;
        request.DeletedAt = DateTime.UtcNow;
        request.DeletedBy = userId;
        request.Status = 9; // 9: Cancelled / Soft Deleted

        await _context.SaveChangesAsync();
        return Ok("Request cancelled successfully.");
    }

    [Authorize(Roles = "Contractor")]
    [HttpPut("leads/{leadId}/status")]
    public async Task<IActionResult> UpdateLeadStatus(Guid leadId, [FromBody] UpdateLeadStatusInput model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var lead = await _context.Leads.FindAsync(leadId);
        if (lead == null || lead.IsDeleted) return NotFound("Lead not found.");

        if (lead.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only update your own CRM leads.");

        lead.Status = model.Status; // 1: New -> 2: Contacting -> 3: Survey etc.
        lead.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Lead status updated successfully.");
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("leads/{leadId}/refund-request")]
    public async Task<IActionResult> RequestRefund(Guid leadId, [FromBody] RefundRequestInput input)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var lead = await _context.Leads.FindAsync(leadId);
        if (lead == null || lead.IsDeleted) return NotFound("Lead not found.");

        if (lead.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only request refund for your own leads.");

        if (lead.RefundStatus != null)
            return BadRequest("A refund request has already been submitted for this lead.");

        if (string.IsNullOrWhiteSpace(input.Reason))
            return BadRequest("Reason is required.");

        lead.RefundStatus = 1; // 1: Pending
        lead.RefundReason = input.Reason;
        lead.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(new { Message = "Refund request submitted successfully.", LeadId = lead.LeadId });
    }
}

public class RefundRequestInput
{
    public string Reason { get; set; } = null!;
}

public class LeadActivityInput
{
    public string ActivityType { get; set; } = null!;
    public string? Note { get; set; }
}

public class QuoteInput
{
    public Guid RequestId { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime? ValidUntil { get; set; }
    public List<QuoteItemInput> Items { get; set; } = new();
    public InternalEstimateInput? InternalEstimate { get; set; }
}

public class QuoteItemInput
{
    public string ItemName { get; set; } = null!;
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}

public class InternalEstimateInput
{
    public Guid ConstructionTypeId { get; set; }
    public double TotalArea { get; set; }
    public double WastagePercent { get; set; }
    public decimal TotalMaterialCost { get; set; }
    public decimal LaborCost { get; set; }
    public decimal ExpectedProfit { get; set; }
    public List<InternalEstimateItemInput> Items { get; set; } = new();
}

public class InternalEstimateItemInput
{
    public Guid MaterialId { get; set; }
    public double QuantityCalculated { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalPrice { get; set; }
}

public class UpdateStatusInput
{
    public byte Status { get; set; }
}

public class ModifyCustomerRequestInput
{
    public string Title { get; set; } = null!;
    public string? Description { get; set; }
    public decimal? Area { get; set; }
    public decimal? Budget { get; set; }
    public string? ProvinceCode { get; set; }
    public string? DistrictCode { get; set; }
    public string? WardCode { get; set; }
    public string? StreetAddress { get; set; }
}

public class UpdateLeadStatusInput
{
    public byte Status { get; set; }
}
