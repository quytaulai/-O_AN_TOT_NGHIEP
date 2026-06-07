using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("Payments");
        builder.HasKey(x => x.PaymentId);

        builder.Property(x => x.Amount).HasPrecision(18, 2);
        builder.Property(x => x.PaymentMethod).HasMaxLength(50).IsUnicode(false);
        builder.Property(x => x.TransactionNo).HasMaxLength(100).IsUnicode(false);

        builder.HasOne(x => x.Project)
            .WithMany(x => x.Payments)
            .HasForeignKey(x => x.ProjectId);

        builder.HasOne(x => x.PaymentSchedule)
            .WithMany(x => x.Payments)
            .HasForeignKey(x => x.ScheduleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
