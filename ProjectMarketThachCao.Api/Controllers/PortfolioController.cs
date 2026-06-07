using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Application.DTOs.Portfolio;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using System.Collections.Generic;
using ProjectMarketThachCao.Api.Services;

namespace ProjectMarketThachCao.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class PortfolioController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IFileUploadService _fileUploadService;

    public PortfolioController(ApplicationDbContext context, IFileUploadService fileUploadService)
    {
        _context = context;
        _fileUploadService = fileUploadService;
    }

    // GET: api/portfolio/contractor/{contractorId}
    [HttpGet("contractor/{contractorId}")]
    public async Task<IActionResult> GetContractorPortfolio(Guid contractorId)
    {
        var portfolios = await _context.PortfolioProjects
            .Include(p => p.Images)
            .Where(p => p.ContractorId == contractorId && !p.IsDeleted)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new PortfolioProjectDto
            {
                PortfolioId = p.PortfolioId,
                ContractorId = p.ContractorId,
                Title = p.Title,
                Description = p.Description,
                TotalArea = p.TotalArea,
                TotalCost = p.TotalCost,
                CompletionDate = p.CompletionDate,
                CreatedAt = p.CreatedAt,
                Images = p.Images.Where(i => !i.IsDeleted).Select(i => new PortfolioImageDto
                {
                    ImageId = i.ImageId,
                    ImageUrl = i.ImageUrl,
                    Caption = i.Caption,
                    IsCover = i.IsCover
                }).ToList()
            })
            .ToListAsync();

        return Ok(portfolios);
    }

    // GET: api/portfolio/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetPortfolio(Guid id)
    {
        var portfolio = await _context.PortfolioProjects
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.PortfolioId == id && !p.IsDeleted);

        if (portfolio == null)
            return NotFound("Portfolio not found.");

        var dto = new PortfolioProjectDto
        {
            PortfolioId = portfolio.PortfolioId,
            ContractorId = portfolio.ContractorId,
            Title = portfolio.Title,
            Description = portfolio.Description,
            TotalArea = portfolio.TotalArea,
            TotalCost = portfolio.TotalCost,
            CompletionDate = portfolio.CompletionDate,
            CreatedAt = portfolio.CreatedAt,
            Images = portfolio.Images.Where(i => !i.IsDeleted).Select(i => new PortfolioImageDto
            {
                ImageId = i.ImageId,
                ImageUrl = i.ImageUrl,
                Caption = i.Caption,
                IsCover = i.IsCover
            }).ToList()
        };

        return Ok(dto);
    }

    // POST: api/portfolio
    [HttpPost]
    [Authorize(Roles = "Contractor")]
    public async Task<IActionResult> CreatePortfolio([FromBody] CreatePortfolioRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
            return Unauthorized("Invalid User ID.");

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null)
            return StatusCode(403, "User is not a valid contractor.");

        var portfolio = new PortfolioProject
        {
            PortfolioId = Guid.NewGuid(),
            ContractorId = contractor.ContractorId,
            Title = request.Title,
            Description = request.Description,
            TotalArea = request.TotalArea,
            TotalCost = request.TotalCost,
            CompletionDate = request.CompletionDate,
            CreatedAt = DateTime.UtcNow,
            Images = request.Images.Select(i => new PortfolioImage
            {
                ImageId = Guid.NewGuid(),
                ImageUrl = i.ImageUrl,
                Caption = i.Caption,
                IsCover = i.IsCover,
                CreatedAt = DateTime.UtcNow
            }).ToList()
        };

        _context.PortfolioProjects.Add(portfolio);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPortfolio), new { id = portfolio.PortfolioId }, portfolio.PortfolioId);
    }

    // POST: api/portfolio/{id}/images
    [HttpPost("{id:guid}/images")]
    [Authorize(Roles = "Contractor")]
    public async Task<IActionResult> UploadImages(Guid id, [FromForm] IFormFileCollection images)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null) return StatusCode(403, "Bạn không phải là Nhà thầu.");

        var portfolio = await _context.PortfolioProjects.Include(p => p.Images).FirstOrDefaultAsync(p => p.PortfolioId == id && !p.IsDeleted);
        if (portfolio == null) return NotFound("Portfolio không tồn tại.");
        
        if (portfolio.ContractorId != contractor.ContractorId) return StatusCode(403, "Bạn không có quyền sửa Portfolio này.");

        if (images == null || images.Count == 0)
            return BadRequest("Không có file ảnh nào được gửi lên.");

        var uploadedUrls = new List<string>();

        foreach (var image in images)
        {
            try
            {
                var url = await _fileUploadService.UploadFileAsync(image, "portfolio_images");
                
                var portfolioImage = new PortfolioImage
                {
                    ImageId = Guid.NewGuid(),
                    PortfolioId = portfolio.PortfolioId,
                    ImageUrl = url,
                    IsCover = portfolio.Images.Count == 0 && uploadedUrls.Count == 0, // Ảnh đầu tiên làm cover
                    CreatedAt = DateTime.UtcNow
                };
                
                _context.PortfolioImages.Add(portfolioImage);
                uploadedUrls.Add(url);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi upload ảnh: {ex.Message}");
            }
        }

        await _context.SaveChangesAsync();

        return Ok(new { Message = "Upload ảnh thành công.", UploadedUrls = uploadedUrls });
    }

    // DELETE: api/portfolio/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Contractor")]
    public async Task<IActionResult> DeletePortfolio(Guid id)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
            return Unauthorized("Invalid User ID.");

        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null)
            return StatusCode(403, "User is not a valid contractor.");

        var portfolio = await _context.PortfolioProjects
            .FirstOrDefaultAsync(p => p.PortfolioId == id && p.ContractorId == contractor.ContractorId && !p.IsDeleted);

        if (portfolio == null)
            return NotFound("Portfolio not found or you don't have permission to delete it.");

        portfolio.IsDeleted = true;
        portfolio.DeletedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }
}
