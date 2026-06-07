using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TestController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("db")]
    public async Task<IActionResult> TestDb()
    {
        var canConnect = await _context.Database.CanConnectAsync();

        return Ok(new
        {
            DatabaseConnected = canConnect
        });
    }
}