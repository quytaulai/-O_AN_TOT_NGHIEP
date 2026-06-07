using ProjectMarketThachCao.Domain.Common;
using ProjectMarketThachCao.Domain.Enums;

namespace ProjectMarketThachCao.Domain.Entities;

public class User : BaseEntity
{
    public Guid UserId { get; set; }

    public string Email { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public string FullName { get; set; } = null!;

    public string? Phone { get; set; }

    public UserRole Role { get; set; }

    public bool IsActive { get; set; }

    // Dùng để lưu trữ các quyền (Role hạt nhân) dành cho Staff, cách nhau bởi dấu phẩy
    // Ví dụ: "ManageUsers,ManageDisputes,ManageFinance"
    public string? Permissions { get; set; }

    public string? AvatarUrl { get; set; }

    public ICollection<RefreshToken> RefreshTokens { get; set; }
        = new List<RefreshToken>();
}
