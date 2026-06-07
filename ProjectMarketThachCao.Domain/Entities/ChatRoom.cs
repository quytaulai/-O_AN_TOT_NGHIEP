using ProjectMarketThachCao.Domain.Common;

namespace ProjectMarketThachCao.Domain.Entities;

public class ChatRoom : BaseEntity
{
    public Guid RoomId { get; set; }
    public Guid? RequestId { get; set; }
    public Guid? ProjectId { get; set; }
    public Guid CustomerUserId { get; set; }
    public Guid ContractorUserId { get; set; }
    public DateTime? LastMessageAt { get; set; }

    public CustomerRequest? CustomerRequest { get; set; }
    public Project? Project { get; set; }
    public User CustomerUser { get; set; } = null!;
    public User ContractorUser { get; set; } = null!;

    public ICollection<ChatMessage> ChatMessages { get; set; } = new List<ChatMessage>();
}
