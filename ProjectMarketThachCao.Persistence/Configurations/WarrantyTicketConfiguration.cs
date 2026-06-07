using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class WarrantyTicketConfiguration : IEntityTypeConfiguration<WarrantyTicket>
{
    public void Configure(EntityTypeBuilder<WarrantyTicket> builder)
    {
        builder.ToTable("WarrantyTickets");
        builder.HasKey(x => x.TicketId);

        builder.Property(x => x.IssueType).HasMaxLength(100).IsRequired();

        builder.HasOne(x => x.Warranty)
            .WithMany(x => x.WarrantyTickets)
            .HasForeignKey(x => x.WarrantyId);
    }
}
