using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using ProjectMarketThachCao.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using Microsoft.OpenApi.Models;
using ProjectMarketThachCao.Api.Hubs;
using ProjectMarketThachCao.Api.Services;
using DotNetEnv;

Env.Load();

var builder = WebApplication.CreateBuilder(args);
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,

                ValidIssuer = builder.Configuration["Jwt:Issuer"],

                ValidAudience = builder.Configuration["Jwt:Audience"],
                RoleClaimType = ClaimTypes.Role,

                IssuerSigningKey =
                    new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(
                            builder.Configuration["Jwt:Key"]!))
            };
        
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs/notification"))
                {
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            }
        };
    }); 
// Add services
builder.Services.AddControllers(options =>
{
    options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
})
.AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"));
});
builder.Services.AddScoped<PasswordService>();
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ProjectMarketThachCao.Api.Services.IFileUploadService, ProjectMarketThachCao.Api.Services.FileUploadService>();

builder.Services.AddSingleton<Microsoft.AspNetCore.SignalR.IUserIdProvider, CustomUserIdProvider>();
builder.Services.AddSignalR();

// Thêm CORS để Frontend có thể gọi API
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.SetIsOriginAllowed(origin => true)
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials();
        });
});

var app = builder.Build();
app.Use(async (context, next) =>
{
    try
    {
        await next(context);
    }
    catch (Exception ex)
    {
        System.IO.File.WriteAllText("exception.txt", ex.ToString());
        throw;
    }
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Sử dụng CORS
app.UseCors("AllowAll");

app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

// Chặn những request từ user đã bị khóa/xóa
app.UseMiddleware<ProjectMarketThachCao.Api.Middlewares.ActiveUserMiddleware>();

app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notification");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ProjectMarketThachCao.Persistence.DbContexts.ApplicationDbContext>();
    if (db.Provinces.Count() < 63)
    {
        var existingCodes = db.Provinces.Select(x => x.ProvinceCode).ToList();
        var allProvinces = new List<ProjectMarketThachCao.Domain.Entities.Province>
        {
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "01", ProvinceName = "Thành phố Hà Nội" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "02", ProvinceName = "Tỉnh Hà Giang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "04", ProvinceName = "Tỉnh Cao Bằng" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "06", ProvinceName = "Tỉnh Bắc Kạn" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "08", ProvinceName = "Tỉnh Tuyên Quang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "10", ProvinceName = "Tỉnh Lào Cai" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "11", ProvinceName = "Tỉnh Điện Biên" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "12", ProvinceName = "Tỉnh Lai Châu" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "14", ProvinceName = "Tỉnh Sơn La" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "15", ProvinceName = "Tỉnh Yên Bái" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "17", ProvinceName = "Tỉnh Hoà Bình" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "19", ProvinceName = "Tỉnh Thái Nguyên" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "20", ProvinceName = "Tỉnh Lạng Sơn" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "22", ProvinceName = "Tỉnh Quảng Ninh" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "24", ProvinceName = "Tỉnh Bắc Giang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "25", ProvinceName = "Tỉnh Phú Thọ" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "26", ProvinceName = "Tỉnh Vĩnh Phúc" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "27", ProvinceName = "Tỉnh Bắc Ninh" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "30", ProvinceName = "Tỉnh Hải Dương" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "31", ProvinceName = "Thành phố Hải Phòng" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "33", ProvinceName = "Tỉnh Hưng Yên" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "34", ProvinceName = "Tỉnh Thái Bình" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "35", ProvinceName = "Tỉnh Hà Nam" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "36", ProvinceName = "Tỉnh Nam Định" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "37", ProvinceName = "Tỉnh Ninh Bình" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "38", ProvinceName = "Tỉnh Thanh Hóa" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "40", ProvinceName = "Tỉnh Nghệ An" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "42", ProvinceName = "Tỉnh Hà Tĩnh" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "44", ProvinceName = "Tỉnh Quảng Bình" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "45", ProvinceName = "Tỉnh Quảng Trị" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "46", ProvinceName = "Tỉnh Thừa Thiên Huế" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "48", ProvinceName = "Thành phố Đà Nẵng" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "49", ProvinceName = "Tỉnh Quảng Nam" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "51", ProvinceName = "Tỉnh Quảng Ngãi" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "52", ProvinceName = "Tỉnh Bình Định" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "54", ProvinceName = "Tỉnh Phú Yên" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "56", ProvinceName = "Tỉnh Khánh Hòa" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "58", ProvinceName = "Tỉnh Ninh Thuận" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "60", ProvinceName = "Tỉnh Bình Thuận" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "62", ProvinceName = "Tỉnh Kon Tum" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "64", ProvinceName = "Tỉnh Gia Lai" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "66", ProvinceName = "Tỉnh Đắk Lắk" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "67", ProvinceName = "Tỉnh Đắk Nông" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "68", ProvinceName = "Tỉnh Lâm Đồng" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "70", ProvinceName = "Tỉnh Bình Phước" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "72", ProvinceName = "Tỉnh Tây Ninh" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "74", ProvinceName = "Tỉnh Bình Dương" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "75", ProvinceName = "Tỉnh Đồng Nai" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "77", ProvinceName = "Tỉnh Bà Rịa - Vũng Tàu" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "79", ProvinceName = "Thành phố Hồ Chí Minh" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "80", ProvinceName = "Tỉnh Long An" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "82", ProvinceName = "Tỉnh Tiền Giang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "83", ProvinceName = "Tỉnh Bến Tre" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "84", ProvinceName = "Tỉnh Trà Vinh" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "86", ProvinceName = "Tỉnh Vĩnh Long" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "87", ProvinceName = "Tỉnh Đồng Tháp" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "89", ProvinceName = "Tỉnh An Giang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "91", ProvinceName = "Tỉnh Kiên Giang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "92", ProvinceName = "Thành phố Cần Thơ" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "93", ProvinceName = "Tỉnh Hậu Giang" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "94", ProvinceName = "Tỉnh Sóc Trăng" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "95", ProvinceName = "Tỉnh Bạc Liêu" },
            new ProjectMarketThachCao.Domain.Entities.Province { ProvinceCode = "96", ProvinceName = "Tỉnh Cà Mau" }
        };
        var toAdd = allProvinces.Where(p => !existingCodes.Contains(p.ProvinceCode)).ToList();
        if (toAdd.Any())
        {
            db.Provinces.AddRange(toAdd);
            db.SaveChanges();
        }
    }
}

app.Run();

public class CustomUserIdProvider : Microsoft.AspNetCore.SignalR.IUserIdProvider
{
    public string? GetUserId(Microsoft.AspNetCore.SignalR.HubConnectionContext connection)
    {
        return connection.User?.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value 
               ?? connection.User?.FindFirst("sub")?.Value 
               ?? connection.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
    }
}

