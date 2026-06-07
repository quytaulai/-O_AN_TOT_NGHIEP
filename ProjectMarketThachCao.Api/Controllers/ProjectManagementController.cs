using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System;
using System.Security.Claims;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/projects")]
public class ProjectManagementController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ProjectManagementController(ApplicationDbContext context)
    {
        _context = context;
    }

    // --- CONTRACTS ---

    [Authorize]
    [HttpPost("contracts")]
    public async Task<IActionResult> CreateContract([FromBody] ContractInput model)
    {
        var quote = await _context.Quotes.Include(q => q.CustomerRequest).FirstOrDefaultAsync(q => q.QuoteId == model.QuoteId);
        if (quote == null) return BadRequest("Quote not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        
        if (contractor == null || quote.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only create a contract for your own quote.");

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.CustomerId == quote.CustomerRequest.CustomerId);
        if (customer == null) return BadRequest("Customer not found.");

        var contract = new Contract
        {
            ContractId = Guid.NewGuid(),
            QuoteId = model.QuoteId,
            ContractNo = "HD-" + DateTime.UtcNow.ToString("yyyyMMdd") + "-" + new Random().Next(1000, 9999),
            SignedDate = null,
            TotalAmount = quote.TotalAmount,
            Status = 1, // 1: Draft / Pending Signature
            CustomTerms = model.CustomTerms,
            CreatedAt = DateTime.UtcNow
        };

        _context.Contracts.Add(contract);
        
        var project = new Project
        {
            ProjectId = Guid.NewGuid(),
            ContractId = contract.ContractId,
            CustomerId = customer.CustomerId,
            ContractorId = quote.ContractorId,
            StartDate = DateTime.UtcNow,
            EndDate = DateTime.UtcNow.AddDays(15),
            ProgressPercent = 0,
            Status = 0, // 0: Pending Contract Signature
            CreatedAt = DateTime.UtcNow
        };
        _context.Projects.Add(project);

        await _context.SaveChangesAsync();
        return Ok(contract);
    }

    [Authorize]
    [HttpPut("contracts/{contractId}/sign")]
    public async Task<IActionResult> SignContract(Guid contractId)
    {
        var contract = await _context.Contracts
            .Include(c => c.Quote)
                .ThenInclude(q => q.CustomerRequest)
            .FirstOrDefaultAsync(c => c.ContractId == contractId);
            
        if (contract == null) return BadRequest("Contract not found.");
        
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        
        if (customer == null || contract.Quote.CustomerRequest.CustomerId != customer.CustomerId)
            return StatusCode(403, "You can only sign your own contract.");

        if (contract.Status == 2)
            return BadRequest("Contract is already signed.");

        contract.Status = 2; // Signed
        contract.SignedDate = DateTime.UtcNow;

        // Auto-update project upon signing
        var project = await _context.Projects.FirstOrDefaultAsync(p => p.ContractId == contract.ContractId);
        if (project != null)
        {
            project.Status = 1; // 1: Planning / Active
            
            // Create Payment Schedules (40% and 60%)
            var amount40 = contract.TotalAmount * 0.4m;
            var amount60 = contract.TotalAmount * 0.6m;

            _context.PaymentSchedules.Add(new PaymentSchedule
            {
                ScheduleId = Guid.NewGuid(),
                ProjectId = project.ProjectId,
                PhaseName = "Cọc 40% (Bắt đầu dự án)",
                Amount = amount40,
                Status = 0, // Unpaid
                CreatedAt = DateTime.UtcNow
            });

            _context.PaymentSchedules.Add(new PaymentSchedule
            {
                ScheduleId = Guid.NewGuid(),
                ProjectId = project.ProjectId,
                PhaseName = "Giải ngân đợt cuối 60% (Nghiệm thu)",
                Amount = amount60,
                Status = 0, // Unpaid
                CreatedAt = DateTime.UtcNow
            });
        }

        await _context.SaveChangesAsync();
        return Ok("test");
    }

    [HttpGet("contracts/{contractId}")]
    public async Task<IActionResult> GetContract(Guid contractId)
    {
        var contract = await _context.Contracts
            .Include(c => c.Quote)
                .ThenInclude(q => q.CustomerRequest)
            .FirstOrDefaultAsync(c => c.ContractId == contractId && !c.IsDeleted);

        if (contract == null) return NotFound("Contract not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        var isAdmin = User.IsInRole("Admin");

        bool hasAccess = isAdmin || 
            (customer != null && contract.Quote.CustomerRequest.CustomerId == customer.CustomerId) ||
            (contractor != null && contract.Quote.ContractorId == contractor.ContractorId);
            
        if (!hasAccess) return StatusCode(403, "You do not have access to this contract.");

        return Ok(contract);
    }

    // --- PROJECTS ---

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> CreateProject([FromBody] ProjectInput model)
    {
        var contract = await _context.Contracts.FindAsync(model.ContractId);
        if (contract == null) return BadRequest("Contract not found.");

        var quote = await _context.Quotes
            .Include(q => q.CustomerRequest)
            .FirstOrDefaultAsync(q => q.QuoteId == contract.QuoteId);
        
        if (quote == null) return BadRequest("Associated Quote not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null || quote.ContractorId != contractor.ContractorId)
            return StatusCode(403, "Only the assigned contractor can create the project.");

        var project = new Project
        {
            ProjectId = Guid.NewGuid(),
            ContractId = model.ContractId,
            CustomerId = quote.CustomerRequest.CustomerId,
            ContractorId = quote.ContractorId,
            StartDate = model.StartDate,
            EndDate = model.EndDate,
            ProgressPercent = 0,
            Status = 1, // 1: Planning
            CreatedAt = DateTime.UtcNow
        };

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();
        return Ok(project);
    }

    [Authorize]
    [HttpGet("{projectId}")]
    public async Task<IActionResult> GetProject(Guid projectId)
    {
        var project = await _context.Projects
            .Include(p => p.Customer)
                .ThenInclude(c => c.User)
            .Include(p => p.Contractor)
                .ThenInclude(c => c.User)
            .Include(p => p.Contract)
            .Include(p => p.ProjectTasks)
                .ThenInclude(pt => pt.TaskTemplate)
            .Include(p => p.ProjectLogs)
            .Include(p => p.PaymentSchedules)
            .FirstOrDefaultAsync(p => p.ProjectId == projectId && !p.IsDeleted);

        if (project == null) return NotFound("Project not found.");

        var hasReviewed = await _context.Reviews.AnyAsync(r => r.ProjectId == projectId);

        var result = new
        {
            projectId = project.ProjectId,
            contractId = project.ContractId,
            customerId = project.CustomerId,
            contractorId = project.ContractorId,
            status = project.Status,
            progressPercent = project.ProgressPercent,
            startDate = project.StartDate,
            endDate = project.EndDate,
            hasReviewed = hasReviewed,
            contract = project.Contract != null ? new {
                status = project.Contract.Status
            } : null,
            customerName = project.Customer?.User?.FullName,
            contractorName = project.Contractor?.CompanyName ?? project.Contractor?.User?.FullName,
            tasks = project.ProjectTasks.Where(t => !t.IsDeleted).Select(t => new {
                taskId = t.TaskId,
                templateName = t.TaskTemplate?.TemplateName,
                customTaskName = t.CustomTaskName,
                status = t.Status
            }).ToList(),
            logs = project.ProjectLogs.OrderByDescending(l => l.CreatedAt).Select(l => new {
                logId = l.LogId,
                description = l.Description,
                createdAt = l.CreatedAt
            }).ToList(),
            schedules = project.PaymentSchedules.OrderBy(s => s.CreatedAt).Select(s => new {
                scheduleId = s.ScheduleId,
                phaseName = s.PhaseName,
                amount = s.Amount,
                status = s.Status
            }).ToList()
        };

        return Ok(result);
    }

    // --- PROJECT TASKS ---

    [Authorize(Roles = "Contractor")]
    [HttpPost("{projectId}/tasks")]
    public async Task<IActionResult> AddTask(Guid projectId, [FromBody] ProjectTaskInput model)
    {
        var project = await _context.Projects.FindAsync(projectId);
        if (project == null) return NotFound("Project not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null || project.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only add tasks to your own projects.");

        var templateExists = await _context.TaskTemplates.AnyAsync(t => t.TaskTemplateId == model.TaskTemplateId && !t.IsDeleted);
        if (!templateExists) return BadRequest("TaskTemplateId does not exist in template library.");

        var task = new ProjectTask
        {
            TaskId = Guid.NewGuid(),
            ProjectId = projectId,
            TaskTemplateId = model.TaskTemplateId,
            CustomTaskName = model.CustomTaskName,
            StartDate = model.StartDate,
            EndDate = model.EndDate,
            Status = 1, // 1: Todo
            CreatedAt = DateTime.UtcNow
        };

        _context.ProjectTasks.Add(task);
        await _context.SaveChangesAsync();
        return Ok(task);
    }

    [Authorize(Roles = "Contractor")]
    [HttpPost("tasks/{taskId}/status")]
    public async Task<IActionResult> UpdateTaskStatus(Guid taskId, [FromBody] UpdateTaskStatusInput model)
    {
        var task = await _context.ProjectTasks.FindAsync(taskId);
        if (task == null) return NotFound("Task not found.");

        var projectToUpdate = await _context.Projects.FindAsync(task.ProjectId);
        if (projectToUpdate == null) return NotFound("Project not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null || projectToUpdate.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only update tasks for your own projects.");

        task.Status = model.Status;
        task.UpdatedAt = DateTime.UtcNow;

        var allTasks = await _context.ProjectTasks.Where(t => t.ProjectId == task.ProjectId && !t.IsDeleted).ToListAsync();
        if (allTasks.Any())
        {
            var completedCount = allTasks.Count(t => t.Status == 3); // 3: Done
            var progress = (completedCount * 100) / allTasks.Count;

            var project = await _context.Projects.FindAsync(task.ProjectId);
            if (project != null)
            {
                project.ProgressPercent = progress;
                if (progress == 100)
                {
                    project.Status = 4; // 4: Completed
                    
                    var warrantyExists = await _context.Warranties.AnyAsync(w => w.ProjectId == project.ProjectId && !w.IsDeleted);
                    if (!warrantyExists)
                    {
                        var warranty = new Warranty
                        {
                            WarrantyId = Guid.NewGuid(),
                            ProjectId = project.ProjectId,
                            StartDate = DateTime.UtcNow,
                            EndDate = DateTime.UtcNow.AddYears(1), // Default 1 year warranty
                            Status = 1, // 1: Active
                            CreatedAt = DateTime.UtcNow
                        };
                        _context.Warranties.Add(warranty);
                    }
                }
                else if (project.Status == 1 && progress > 0)
                {
                    project.Status = 2; // 2: InProgress
                }
            }
        }

        await _context.SaveChangesAsync();
        return Ok("Task status updated successfully.");
    }

    // --- PROJECT ACTIVITY LOGS ---

    [Authorize(Roles = "Contractor")]
    [HttpPost("{projectId}/logs")]
    public async Task<IActionResult> AddLog(Guid projectId, [FromBody] ProjectLogInput model)
    {
        var project = await _context.Projects.FindAsync(projectId);
        if (project == null) return NotFound("Project not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        if (contractor == null || project.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only add logs to your own projects.");

        var log = new ProjectLog
        {
            LogId = Guid.NewGuid(),
            ProjectId = projectId,
            Description = model.Description,
            CreatedAt = DateTime.UtcNow
        };

        _context.ProjectLogs.Add(log);
        await _context.SaveChangesAsync();
        return Ok(log);
    }

    [Authorize]
    [HttpPut("{projectId}/status")]
    public async Task<IActionResult> CloseProject(Guid projectId, [FromBody] UpdateProjectStatusInput model)
    {
        var project = await _context.Projects.FindAsync(projectId);
        if (project == null || project.IsDeleted) return NotFound("Project not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null || project.CustomerId != customer.CustomerId)
            return StatusCode(403, "You can only close your own projects.");

        project.Status = model.Status;
        project.UpdatedAt = DateTime.UtcNow;

        if (model.Status == 4) // 4: Completed
        {
            var warrantyExists = await _context.Warranties.AnyAsync(w => w.ProjectId == projectId && !w.IsDeleted);
            if (!warrantyExists)
            {
                var warranty = new Warranty
                {
                    WarrantyId = Guid.NewGuid(),
                    ProjectId = projectId,
                    StartDate = DateTime.UtcNow,
                    EndDate = DateTime.UtcNow.AddYears(1), // Default 1 year warranty
                    Status = 1, // 1: Active
                    CreatedAt = DateTime.UtcNow
                };
                _context.Warranties.Add(warranty);
            }
        }

        await _context.SaveChangesAsync();
        return Ok("Project status updated successfully. Warranty period initialized.");
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetProjects([FromQuery] int pageIndex = 1, [FromQuery] int pageSize = 20)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var query = _context.Projects.Where(p => !p.IsDeleted);

        if (User.IsInRole("Customer"))
        {
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
            if (customer == null) return BadRequest("Customer profile not found.");
            query = query.Where(p => p.CustomerId == customer.CustomerId);
        }
        else if (User.IsInRole("Contractor"))
        {
            var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
            if (contractor == null) return BadRequest("Contractor profile not found.");
            query = query.Where(p => p.ContractorId == contractor.ContractorId);
        }

        var totalCount = await query.CountAsync();
        var projects = await query
            .Include(p => p.Contract)
                .ThenInclude(c => c.Quote)
                    .ThenInclude(q => q.CustomerRequest)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new
            {
                p.ProjectId,
                p.ContractId,
                ContractNo = p.Contract != null ? p.Contract.ContractNo : "",
                ProjectTitle = p.Contract != null && p.Contract.Quote != null && p.Contract.Quote.CustomerRequest != null ? p.Contract.Quote.CustomerRequest.Title : "Dự án thi công",
                p.CustomerId,
                p.ContractorId,
                ContractorName = p.Contractor.CompanyName,
                p.StartDate,
                p.EndDate,
                p.ProgressPercent,
                p.Status,
                p.CreatedAt
            })
            .ToListAsync();

        return Ok("test");
    }

    [Authorize]
    [HttpGet("contracts/{contractId}/export-pdf")]
    public async Task<IActionResult> ExportContractPdf(Guid contractId)
    {
        var contract = await _context.Contracts
            .Include(c => c.Quote)
                .ThenInclude(q => q.CustomerRequest)
            .FirstOrDefaultAsync(c => c.ContractId == contractId && !c.IsDeleted);

        if (contract == null) return NotFound("Contract not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);
        var customerAccess = await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        var contractorAccess = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == userId);
        var isAdminRole = User.IsInRole("Admin");

        bool hasAccessToPdf = isAdminRole || 
            (customerAccess != null && contract.Quote.CustomerRequest.CustomerId == customerAccess.CustomerId) ||
            (contractorAccess != null && contract.Quote.ContractorId == contractorAccess.ContractorId);
            
        if (!hasAccessToPdf) return StatusCode(403, "You do not have access to this contract.");

        var quote = contract.Quote;
        var contractor = await _context.Contractors.Include(c => c.User).FirstOrDefaultAsync(c => c.ContractorId == quote.ContractorId);
        var customer = await _context.Customers.Include(c => c.User).FirstOrDefaultAsync(c => c.CustomerId == quote.CustomerRequest.CustomerId);

        var contractorName = contractor?.CompanyName ?? contractor?.User?.FullName ?? "Nha thau thach cao";
        var customerName = customer?.User?.FullName ?? "Khach hang";

        var contractHtml = $@"
================================================================================
                       CONG HOA XA HOI CHU NGHIA VIET NAM
                          Doc lap - Tu do - Hanh phuc
================================================================================
                              HOP DONG THI CONG THACH CAO
                                  So: {contract.ContractNo}

- Can cu theo nhu cau cua Khach hang va nang luc thi cong cua Nha thau.
- Hom nay, ngay {contract.SignedDate:dd} thang {contract.SignedDate:MM} nam {contract.SignedDate:yyyy}, chung toi gom:

BEN A (KHACH HANG):
- Ong/Ba: {customerName}
- Dien thoai: {customer?.User?.Phone ?? "Chua cap nhat"}
- Dia chi: {customer?.StreetAddress ?? "Chua cap nhat"}

BEN B (NHA THAU):
- Don vi/Ca nhan: {contractorName}
- Dien thoai: {contractor?.User?.Phone ?? "Chua cap nhat"}
- Mo ta: {contractor?.Description ?? "Nha thau thach cao chuyen nghiep"}

DIEU 1: NOI DUNG CONG VIEC & GIA TRI HOP DONG
- Noi dung: Thi cong cac hang muc thach cao theo yeu cau: '{quote.CustomerRequest.Title}'
- Thoi gian thi cong du kien: 15 ngay
- Dia diem: {contract.Quote.CustomerRequest.ProvinceCode}
- Tong gia tri: {contract.TotalAmount:N0} VND

DIEU KHOAN BO SUNG:
{contract.CustomTerms ?? "Khong co dieu khoan bo sung."}

Dieu 2: Thanh toan
- Ben A thanh toan cho Ben B theo tung dot hoac sau khi nghiem thu.
- Thanh toan lam cac dot theo Tien do Thoa thuan tren he thong.

DIEU 3: DIEU KHOAN CAM KET & BAO HANH
- Ben B cam ket thi cong dung ky thuat, dung chung loai vat tu da thoa thuan.
- Cong trinh duoc bao hanh lam theo chinh sach bao hanh sau khi nghiem thu Completed.

                        DAI DIEN BEN A                  DAI DIEN BEN B
                          (Ky, ho ten)                    (Ky, ho ten)
";
        var bytes = System.Text.Encoding.UTF8.GetBytes(contractHtml);
        return File(bytes, "application/pdf", $"HopDong_ThachCao_{contract.ContractNo}.pdf");
    }

    [HttpGet("contracts/{contractId}/preview")]
    public async Task<IActionResult> GetContractPreview(Guid contractId)
    {
        var contract = await _context.Contracts
            .Include(c => c.Quote)
                .ThenInclude(q => q.CustomerRequest)
            .FirstOrDefaultAsync(c => c.ContractId == contractId && !c.IsDeleted);

        if (contract == null) return NotFound("Contract not found.");

        var quote = contract.Quote;
        var contractor = await _context.Contractors.Include(c => c.User).FirstOrDefaultAsync(c => c.ContractorId == quote.ContractorId);
        var customer = await _context.Customers.Include(c => c.User).FirstOrDefaultAsync(c => c.CustomerId == quote.CustomerRequest.CustomerId);

        return Ok("test");
    }

    [Authorize(Roles = "Contractor")]
    [HttpPut("{projectId}/progress")]
    public async Task<IActionResult> UpdateProgress(Guid projectId, [FromBody] UpdateProjectProgressInput input)
    {
        var project = await _context.Projects.FindAsync(projectId);
        if (project == null) return NotFound("Project not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == Guid.Parse(userIdString));
        if (contractor == null || project.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only update your own project's progress.");

        if (input.ProgressPercent < 0 || input.ProgressPercent > 100)
            return BadRequest("Progress must be between 0 and 100.");

        project.ProgressPercent = input.ProgressPercent;
        
        // Auto update status if 100%
        if (project.ProgressPercent == 100 && project.Status < 4)
        {
            project.Status = 4; // Hoàn thành
        }

        await _context.SaveChangesAsync();
        return Ok("test");
    }

    [Authorize(Roles = "Contractor")]
    [HttpPut("{projectId}/tasks/{taskId}/status")]
    public async Task<IActionResult> UpdateTaskStatus(Guid projectId, Guid taskId, [FromBody] UpdateTaskStatusInput input)
    {
        var task = await _context.ProjectTasks.Include(t => t.Project).FirstOrDefaultAsync(t => t.TaskId == taskId && t.ProjectId == projectId);
        if (task == null) return NotFound("Task not found.");

        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var contractor = await _context.Contractors.FirstOrDefaultAsync(c => c.UserId == Guid.Parse(userIdString));
        if (contractor == null || task.Project.ContractorId != contractor.ContractorId)
            return StatusCode(403, "You can only update tasks in your own project.");

        task.Status = input.Status;
        if (input.Status == 2) // Completed
        {
            task.EndDate = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
        return Ok("test");
    }
}

public class UpdateProjectProgressInput
{
    public int ProgressPercent { get; set; }
}

public class ContractInput
{
    public Guid QuoteId { get; set; }
    public string? CustomTerms { get; set; }
}

public class ProjectInput
{
    public Guid ContractId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

public class ProjectTaskInput
{
    public Guid TaskTemplateId { get; set; }
    public string? CustomTaskName { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

public class UpdateTaskStatusInput
{
    public byte Status { get; set; }
}

public class ProjectLogInput
{
    public string Description { get; set; } = null!;
}

public class UpdateProjectStatusInput
{
    public byte Status { get; set; }
}

