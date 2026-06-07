using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;
using System.Threading.Tasks;

namespace ProjectMarketThachCao.Api.Middlewares;

public class ActiveUserMiddleware
{
    private readonly RequestDelegate _next;

    public ActiveUserMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ApplicationDbContext dbContext)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var userIdString = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (Guid.TryParse(userIdString, out var userId))
            {
                // Kiểm tra trực tiếp Database xem User có bị khóa hoặc xóa không
                // Sử dụng AsNoTracking() để truy vấn nhanh, không tốn tài nguyên tracking của EF
                var isBlocked = await dbContext.Users
                    .AsNoTracking()
                    .AnyAsync(u => u.UserId == userId && (!u.IsActive || u.IsDeleted));

                if (isBlocked)
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await context.Response.WriteAsync("Your account has been blocked or deleted by the Administrator.");
                    return; // Chặn ngang Request, không cho đi tiếp vào Controller
                }
            }
        }

        await _next(context);
    }
}
