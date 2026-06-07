namespace ProjectMarketThachCao.Api.Services;

public interface INotificationService
{
    Task SendNotificationAsync(Guid userId, string title, string content, string type = "System");
}
