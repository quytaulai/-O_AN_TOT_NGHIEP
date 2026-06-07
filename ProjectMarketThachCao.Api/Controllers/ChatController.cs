using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;
using ProjectMarketThachCao.Persistence.DbContexts;
using System.Security.Claims;

using ProjectMarketThachCao.Api.Services;

namespace ProjectMarketThachCao.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/chat")]
public class ChatController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public ChatController(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    [HttpPost("rooms")]
    public async Task<IActionResult> CreateRoom([FromBody] ChatRoomInput model)
    {
        var currentUserIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (currentUserIdString == null) return Unauthorized();
        var currentUserId = Guid.Parse(currentUserIdString);

        if (currentUserId != model.CustomerUserId && currentUserId != model.ContractorUserId)
            return StatusCode(403, "You can only create chat rooms for yourself.");

        var customerExists = await _context.Users.AnyAsync(u => u.UserId == model.CustomerUserId);
        var contractorExists = await _context.Users.AnyAsync(u => u.UserId == model.ContractorUserId);
        if (!customerExists || !contractorExists)
            return BadRequest("Customer or Contractor user not found.");

        var room = await _context.ChatRooms
            .FirstOrDefaultAsync(r => r.CustomerUserId == model.CustomerUserId 
                                   && r.ContractorUserId == model.ContractorUserId 
                                   && !r.IsDeleted);

        if (room != null)
        {
            bool updated = false;
            if (model.RequestId.HasValue && room.RequestId == null)
            {
                room.RequestId = model.RequestId;
                updated = true;
            }
            if (model.ProjectId.HasValue && room.ProjectId == null)
            {
                room.ProjectId = model.ProjectId;
                updated = true;
            }
            if (updated)
            {
                await _context.SaveChangesAsync();
            }
            return Ok(room);
        }

        room = new ChatRoom
        {
            RoomId = Guid.NewGuid(),
            RequestId = model.RequestId,
            ProjectId = model.ProjectId,
            CustomerUserId = model.CustomerUserId,
            ContractorUserId = model.ContractorUserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.ChatRooms.Add(room);
        await _context.SaveChangesAsync();
        return Ok(room);
    }

    [HttpGet("rooms")]
    public async Task<IActionResult> GetRooms()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var rooms = await _context.ChatRooms
            .Where(r => (r.CustomerUserId == userId || r.ContractorUserId == userId) && !r.IsDeleted)
            .OrderByDescending(r => r.LastMessageAt ?? r.CreatedAt)
            .Select(r => new
            {
                r.RoomId,
                r.RequestId,
                RequestTitle = r.CustomerRequest != null ? r.CustomerRequest.Title : null,
                r.ProjectId,
                CustomerName = r.CustomerUser.FullName,
                ContractorName = r.ContractorUser.FullName,
                r.LastMessageAt,
                r.CreatedAt
            })
            .ToListAsync();

        return Ok(rooms);
    }

    [HttpPost("rooms/{roomId}/messages")]
    public async Task<IActionResult> SendMessage(Guid roomId, [FromBody] ChatMessageInput model)
    {
        var senderIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (senderIdString == null) return Unauthorized();
        var senderId = Guid.Parse(senderIdString);

        var room = await _context.ChatRooms.FindAsync(roomId);
        if (room == null || room.IsDeleted) return NotFound("Chat room not found.");

        if (room.CustomerUserId != senderId && room.ContractorUserId != senderId)
            return StatusCode(403, "You are not part of this chat room.");

        var message = new ChatMessage
        {
            MessageId = Guid.NewGuid(),
            RoomId = roomId,
            SenderId = senderId,
            Content = model.Content,
            AttachmentId = model.AttachmentId,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.ChatMessages.Add(message);
        
        room.LastMessageAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var receiverId = room.CustomerUserId == senderId ? room.ContractorUserId : room.CustomerUserId;
        var sender = await _context.Users.FindAsync(senderId);
        if (receiverId != Guid.Empty && sender != null)
        {
            await _notificationService.SendNotificationAsync(
                receiverId,
                "Tin nhắn mới",
                $"{sender.FullName ?? "Ai đó"} vừa gửi tin nhắn cho bạn.",
                "Message"
            );
        }

        return Ok(message);
    }

    [HttpGet("rooms/{roomId}/messages")]
    public async Task<IActionResult> GetMessages(Guid roomId)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var room = await _context.ChatRooms.FindAsync(roomId);
        if (room == null || room.IsDeleted) return NotFound("Chat room not found.");

        if (room.CustomerUserId != userId && room.ContractorUserId != userId)
            return StatusCode(403, "You are not part of this chat room.");

        var messages = await _context.ChatMessages
            .Where(m => m.RoomId == roomId && !m.IsDeleted)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new
            {
                m.MessageId,
                m.SenderId,
                SenderName = m.Sender.FullName,
                m.Content,
                m.AttachmentId,
                m.IsRead,
                m.ReadAt,
                m.CreatedAt
            })
            .ToListAsync();

        return Ok(messages);
    }

    [HttpPost("messages/{messageId}/read")]
    public async Task<IActionResult> MarkMessageAsRead(Guid messageId)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var message = await _context.ChatMessages
            .Include(m => m.ChatRoom)
            .FirstOrDefaultAsync(m => m.MessageId == messageId);

        if (message == null || message.IsDeleted) return NotFound("Message not found.");

        if (message.SenderId == userId)
            return BadRequest("Cannot mark your own message as read.");

        if (message.ChatRoom.CustomerUserId != userId && message.ChatRoom.ContractorUserId != userId)
            return Forbid();

        message.IsRead = true;
        message.ReadAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return Ok("Message marked as read.");
    }

    [HttpPut("messages/{messageId}/recall")]
    public async Task<IActionResult> RecallMessage(Guid messageId)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdString == null) return Unauthorized();
        var userId = Guid.Parse(userIdString);

        var message = await _context.ChatMessages.FindAsync(messageId);
        if (message == null || message.IsDeleted) return NotFound("Message not found.");

        if (message.SenderId != userId)
            return StatusCode(403, "You can only recall your own messages.");

        message.Content = "Tin nhắn đã bị thu hồi";
        message.AttachmentId = null;
        message.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok("Message recalled successfully.");
    }
    [HttpGet("debug-rooms")]
    [AllowAnonymous]
    public async Task<IActionResult> DebugRooms()
    {
        var rooms = await _context.ChatRooms.Select(r => new { r.RoomId, r.CustomerUserId, r.ContractorUserId, r.RequestId, r.ProjectId }).ToListAsync();
        var users = await _context.Users.Select(u => new { u.UserId, u.Role, u.Email }).ToListAsync();
        return Ok(new { rooms, users });
    }
}

public class ChatRoomInput
{
    public Guid? RequestId { get; set; }
    public Guid? ProjectId { get; set; }
    public Guid CustomerUserId { get; set; }
    public Guid ContractorUserId { get; set; }
}

public class ChatMessageInput
{
    public string Content { get; set; } = null!;
    public Guid? AttachmentId { get; set; }
}
