using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;

namespace ProjectMarketThachCao.Api.Controllers;

[ApiController]
[Route("api/location")]
public class LocationController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public LocationController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("provinces")]
    public async Task<IActionResult> GetProvinces()
    {
        var provinces = await _context.Provinces
            .OrderBy(p => p.ProvinceName)
            .Select(p => new { p.ProvinceCode, p.ProvinceName })
            .ToListAsync();
        return Ok(provinces);
    }

    [HttpGet("provinces/{provinceCode}/districts")]
    public async Task<IActionResult> GetDistricts(string provinceCode)
    {
        var districts = await _context.Districts
            .Where(d => d.ProvinceCode == provinceCode)
            .OrderBy(d => d.DistrictName)
            .Select(d => new { d.DistrictCode, d.ProvinceCode, d.DistrictName })
            .ToListAsync();
        return Ok(districts);
    }

    [HttpGet("districts/{districtCode}/wards")]
    public async Task<IActionResult> GetWards(string districtCode)
    {
        var wards = await _context.Wards
            .Where(w => w.DistrictCode == districtCode)
            .OrderBy(w => w.WardName)
            .Select(w => new { w.WardCode, w.DistrictCode, w.WardName })
            .ToListAsync();
        return Ok(wards);
    }
}
