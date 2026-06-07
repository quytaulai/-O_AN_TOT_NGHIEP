namespace ProjectMarketThachCao.Application.DTOs.Auth;

public class RegisterCustomerRequest
{
    public string FullName { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Password { get; set; } = null!;

    public string? Phone { get; set; }
}