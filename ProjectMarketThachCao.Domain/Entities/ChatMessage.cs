using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class ChatMessage : BaseEntity
{
    public Guid MessageId { get; set; }
    public Guid RoomId { get; set; }
    public Guid SenderId { get; set; }
    public string Content { get; set; } = null!;
    public Guid? AttachmentId { get; set; }
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }

    public ChatRoom ChatRoom { get; set; } = null!;
    public User Sender { get; set; } = null!;
    public Attachment? Attachment { get; set; }
}
