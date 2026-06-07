namespace ProjectMarketThachCao.Application.DTOs.Auth;

public class RegisterContractorRequest
{
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
    public string? Phone { get; set; }
    public string? CompanyName { get; set; }
}
