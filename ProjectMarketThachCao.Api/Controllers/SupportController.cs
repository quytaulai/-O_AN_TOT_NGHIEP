using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.IO;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/support")]
public class SupportController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SupportController(ApplicationDbContext context)
    {
        _context = context;
    }

    // --- REVIEWS ---

    [Authorize(Roles = "Customer")]
    [HttpPost("reviews")]
    public async Task<IActionResult> CreateReview([FromBody] ReviewInput model)
    {
        var project = await _context.Projects.FindAsync(model.ProjectId);
        if (project == null) return NotFound("Project not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();

        var userId = Guid.Parse(userIdString);
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return BadRequest("Customer profile not found.");

        if (model.Rating < 1 || model.Rating > 5)
            return BadRequest("Rating must be between 1 and 5.");

        var review = new Review
        {
            ReviewId = Guid.NewGuid(),
            ProjectId = model.ProjectId,
            CustomerId = customer.CustomerId,
            ContractorId = project.ContractorId,
            Rating = model.Rating,
            Comment = model.Comment,
            CreatedAt = DateTime.UtcNow
        };

        _context.Reviews.Add(review);

        var stats = await _context.ContractorStatistics.FindAsync(project.ContractorId);
        if (stats != null)
        {
            var contractorReviews = await _context.Reviews
                .Where(r => r.ContractorId == project.ContractorId && !r.IsDeleted)
                .ToListAsync();
            
            contractorReviews.Add(review);
            stats.AverageRating = (decimal)contractorReviews.Average(r => r.Rating);
            stats.UpdatedAt = DateTime.UtcNow;
        }

        _context.AuditLogs.Add(new AuditLog
        {
            AuditLogId = Guid.NewGuid(),
            UserId = userId,
            AffectedTable = "Reviews",
            AffectedId = review.ReviewId,
            ActionType = "Create",
            NewValues = $"Rating: {model.Rating}",
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();
        return Ok(review);
    }

    [HttpGet("contractors/{contractorId}/reviews")]
    public async Task<IActionResult> GetContractorReviews(Guid contractorId)
    {
        var reviews = await _context.Reviews
            .Where(r => r.ContractorId == contractorId && !r.IsDeleted)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.ReviewId,
                r.Rating,
                r.Comment,
                r.CreatedAt,
                CustomerName = r.Customer.User.FullName
            })
            .ToListAsync();

        return Ok(reviews);
    }

    // --- WARRANTIES & TICKETS ---

    [Authorize]
    [HttpPost("warranties")]
    public async Task<IActionResult> CreateWarranty([FromBody] WarrantyInput model)
    {
        var project = await _context.Projects.FindAsync(model.ProjectId);
        if (project == null) return NotFound("Project not found.");

        var warranty = new Warranty
        {
            WarrantyId = Guid.NewGuid(),
            ProjectId = model.ProjectId,
            StartDate = DateTime.UtcNow.Date,
            EndDate = DateTime.UtcNow.Date.AddYears(model.YearsDuration),
            Status = 1, // 1: Active
            CreatedAt = DateTime.UtcNow
        };

        _context.Warranties.Add(warranty);
        await _context.SaveChangesAsync();
        return Ok(warranty);
    }

    [Authorize]
    [HttpPost("warranties/{warrantyId}/tickets")]
    public async Task<IActionResult> RaiseTicket(Guid warrantyId, [FromBody] TicketInput model)
    {
        var ticket = new WarrantyTicket
        {
            TicketId = Guid.NewGuid(),
            WarrantyId = warrantyId,
            IssueType = model.IssueType,
            Description = model.Description,
            Status = 1, // 1: Pending
            CreatedAt = DateTime.UtcNow
        };

        _context.WarrantyTickets.Add(ticket);
        await _context.SaveChangesAsync();
        return Ok(ticket);
    }

    // --- NOTIFICATIONS ---

    [Authorize]
    [HttpGet("notifications")]
    public async Task<IActionResult> GetNotifications()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();

        var userId = Guid.Parse(userIdString);
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsDeleted)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new
            {
                n.NotificationId,
                n.Title,
                n.Content,
                n.NotificationType,
                n.IsRead,
                n.CreatedAt
            })
            .ToListAsync();

        return Ok(notifications);
    }

    [Authorize]
    [HttpPost("notifications/{id}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null) return NotFound();

        notification.IsRead = true;
        notification.ReadAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return Ok("Notification marked as read.");
    }

    // --- ATTACHMENTS ---

    [Authorize]
    [HttpPost("attachments")]
    public async Task<IActionResult> UploadAttachment([FromBody] AttachmentInput model)
    {
        var attachment = new Attachment
        {
            AttachmentId = Guid.NewGuid(),
            EntityType = model.EntityType,
            EntityId = model.EntityId,
            FileName = model.FileName,
            FileUrl = model.FileUrl,
            ContentType = model.ContentType,
            FileSize = model.FileSize,
            CreatedAt = DateTime.UtcNow
        };

        _context.Attachments.Add(attachment);
        await _context.SaveChangesAsync();
        return Ok(attachment);
    }

    [Authorize]
    [HttpGet("attachments/{entityType}/{entityId}")]
    public async Task<IActionResult> GetAttachments(string entityType, Guid entityId)
    {
        var attachments = await _context.Attachments
            .Where(a => a.EntityType == entityType && a.EntityId == entityId && !a.IsDeleted)
            .ToListAsync();

        return Ok(attachments);
    }

    [Authorize]
    [HttpPost("upload")]
    public async Task<IActionResult> UploadFile(
        IFormFile file,
        [FromForm] string entityType,
        [FromForm] Guid entityId)
    {
        if (file == null || file.Length == 0)
            return BadRequest("No file uploaded.");

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var uniqueFileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var fileStream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(fileStream);
        }

        var fileUrl = $"/uploads/{uniqueFileName}";

        var attachment = new Attachment
        {
            AttachmentId = Guid.NewGuid(),
            EntityType = entityType,
            EntityId = entityId,
            FileName = file.FileName,
            FileUrl = fileUrl,
            ContentType = file.ContentType,
            FileSize = file.Length,
            CreatedAt = DateTime.UtcNow
        };

        _context.Attachments.Add(attachment);
        await _context.SaveChangesAsync();

        return Ok(attachment);
    }

    [Authorize(Roles = "Admin, ManageUsers")]
    [HttpGet("audit-logs")]
    public async Task<IActionResult> GetAuditLogs([FromQuery] string? table, [FromQuery] string? action)
    {
        var query = _context.AuditLogs.AsQueryable();
        if (!string.IsNullOrEmpty(table))
            query = query.Where(a => a.AffectedTable == table);
        if (!string.IsNullOrEmpty(action))
            query = query.Where(a => a.ActionType == action);
        
        var logs = await query.OrderByDescending(a => a.CreatedAt).Take(100).ToListAsync();
        return Ok(logs);
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("reviews/{reviewId}/reply")]
    public async Task<IActionResult> ReplyToReview(Guid reviewId, [FromBody] ReplyCommentInput model)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return BadRequest("Contractor profile not found.");

        var review = await _context.Reviews.FindAsync(reviewId);
        if (review == null || review.IsDeleted) return NotFound("Review not found.");

        if (review.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only reply to reviews targeting your company.");

        review.ReplyComment = model.ReplyComment;
        review.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Reply added successfully.");
    }

    [Authorize]
    [HttpPut("tickets/{ticketId}/status")]
    public async Task<IActionResult> UpdateTicketStatus(Guid ticketId, [FromBody] UpdateTicketStatusInput model)
    {
        var ticket = await _context.WarrantyTickets.FindAsync(ticketId);
        if (ticket == null || ticket.IsDeleted) return NotFound("Warranty ticket not found.");

        ticket.Status = model.Status; // 2: Processing -> 3: Resolved etc.
        ticket.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Warranty ticket status updated successfully.");
    }
}

public class ReviewInput
{
    public Guid ProjectId { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
}

public class WarrantyInput
{
    public Guid ProjectId { get; set; }
    public int YearsDuration { get; set; } = 1;
}

public class TicketInput
{
    public string IssueType { get; set; } = null!;
    public string Description { get; set; } = null!;
}

public class AttachmentInput
{
    public string EntityType { get; set; } = null!;
    public Guid EntityId { get; set; }
    public string FileName { get; set; } = null!;
    public string FileUrl { get; set; } = null!;
    public string? ContentType { get; set; }
    public long? FileSize { get; set; }
}

public class ReplyCommentInput
{
    public string ReplyComment { get; set; } = null!;
}

public class UpdateTicketStatusInput
{
    public byte Status { get; set; }
}
