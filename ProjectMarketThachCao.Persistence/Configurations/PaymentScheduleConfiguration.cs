using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class PaymentScheduleConfiguration : IEntityTypeConfiguration<PaymentSchedule>
{
    public void Configure(EntityTypeBuilder<PaymentSchedule> builder)
    {
        builder.ToTable("PaymentSchedules");
        builder.HasKey(x => x.ScheduleId);

        builder.Property(x => x.PhaseName).HasMaxLength(255).IsRequired();
        builder.Property(x => x.Amount).HasPrecision(18, 2);

        builder.HasOne(x => x.Project)
            .WithMany(x => x.PaymentSchedules)
            .HasForeignKey(x => x.ProjectId);
    }
}
