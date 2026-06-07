using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;
using System.Collections.Generic;

namespace ProjectMarketThachCao.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ReviewsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ReviewsController(ApplicationDbContext context)
    {
        _context = context;
    }

    public class CreateReviewInput
    {
        public int Rating { get; set; } // 1 to 5
        public string? Comment { get; set; }
    }

    public class ReplyReviewInput
    {
        public string ReplyComment { get; set; } = string.Empty;
    }

    // POST: api/reviews/projects/{projectId}
    [HttpPost("projects/{projectId:guid}")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> CreateReview(Guid projectId, [FromBody] CreateReviewInput input)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        if (input.Rating < 1 || input.Rating > 5) return BadRequest("Rating must be between 1 and 5.");

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null) return StatusCode(403, "Bạn không phải là Khách hàng.");

        var project = await _context.Projects.FirstOrDefaultAsync(p => p.ProjectId == projectId);
        if (project == null) return NotFound("Dự án không tồn tại.");

        if (project.CustomerId != customer.CustomerId) return StatusCode(403, "Bạn không có quyền đánh giá dự án này.");

        // Chỉ cho phép review khi dự án đã hoàn thành (Status = 4)
        if (project.Status != 4) return BadRequest("Chỉ có thể đánh giá khi dự án đã hoàn thành.");

        // Kiểm tra xem đã review chưa
        var existingReview = await _context.Reviews.FirstOrDefaultAsync(r => r.ProjectId == projectId);
        if (existingReview != null) return BadRequest("Bạn đã đánh giá dự án này rồi.");

        var review = new Review
        {
            ReviewId = Guid.NewGuid(),
            ProjectId = projectId,
            CustomerId = customer.CustomerId,
            ContractorId = project.ContractorId,
            Rating = input.Rating,
            Comment = input.Comment,
            CreatedAt = DateTime.UtcNow
        };

        _context.Reviews.Add(review);

        // Update Contractor's overall rating
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.ContractorId == project.ContractorId);
        if (contractor != null)
        {
            double newTotal = (contractor.Rating * contractor.RatingCount) + input.Rating;
            contractor.RatingCount += 1;
            contractor.Rating = newTotal / contractor.RatingCount;
        }

        await _context.SaveChangesAsync();

        return Ok(new { Message = "Đánh giá thành công.", ReviewId = review.ReviewId });
    }

    // PUT: api/reviews/{reviewId}/reply
    [HttpPut("{reviewId:guid}/reply")]
    [Authorize(Roles = "Contractor")]
    public async Task<IActionResult> ReplyReview(Guid reviewId, [FromBody] ReplyReviewInput input)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return StatusCode(403, "Bạn không phải là Nhà thầu.");

        var review = await _context.Reviews.FirstOrDefaultAsync(r => r.ReviewId == reviewId);
        if (review == null) return NotFound("Đánh giá không tồn tại.");

        if (review.ContractorId != contractor.ContractorId) return StatusCode(403, "Bạn không có quyền phản hồi đánh giá này.");

        review.ReplyComment = input.ReplyComment;
        review.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { Message = "Đã gửi phản hồi đánh giá." });
    }

    // GET: api/reviews/contractors/{contractorId}
    [HttpGet("contractors/{contractorId:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetContractorReviews(Guid contractorId)
    {
        var reviews = await _context.Reviews
            .Include(r => r.Customer)
                .ThenInclude(c => c.User) // Để lấy tên khách hàng
            .Include(r => r.Project)
            .Where(r => r.ContractorId == contractorId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.ReviewId,
                r.ProjectId,
                r.Rating,
                r.Comment,
                r.ReplyComment,
                r.CreatedAt,
                CustomerName = r.Customer.User.FullName ?? "Khách hàng ẩn danh",
                ProjectTitle = "Dự án thi công" // Giả sử không có trường Title trong Project, có thể map tuỳ ý
            })
            .ToListAsync();

        var averageRating = reviews.Count > 0 ? reviews.Average(r => r.Rating) : 0;

        return Ok(new
        {
            ContractorId = contractorId,
            AverageRating = Math.Round(averageRating, 1),
            TotalReviews = reviews.Count,
            Reviews = reviews
        });
    }
}
