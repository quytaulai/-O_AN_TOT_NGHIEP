using Microsoft.AspNetCore.SignalR;
using ProjectMarketThachCao.Api.Hubs;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;

namespace ProjectMarketThachCao.Api.Services;

public class NotificationService : INotificationService
{
    private readonly ApplicationDbContext _context;
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationService(
        ApplicationDbContext context, 
        IHubContext<NotificationHub> hubContext)
    {
        _context = context;
        _hubContext = hubContext;
    }

    public async Task SendNotificationAsync(Guid userId, string title, string content, string type = "System")
    {
        // 1. Save to Database
        var notification = new Notification
        {
            NotificationId = Guid.NewGuid(),
            UserId = userId,
            Title = title,
            Content = content,
            NotificationType = type,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        // 2. Send via SignalR to the specific user
        await _hubContext.Clients.User(userId.ToString()).SendAsync("ReceiveNotification", new
        {
            notification.NotificationId,
            notification.Title,
            notification.Content,
            notification.NotificationType,
            notification.CreatedAt
        });
    }
}
