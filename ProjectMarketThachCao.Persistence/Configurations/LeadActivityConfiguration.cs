using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class LeadActivityConfiguration : IEntityTypeConfiguration<LeadActivity>
{
    public void Configure(EntityTypeBuilder<LeadActivity> builder)
    {
        builder.ToTable("LeadActivities");
        builder.HasKey(x => x.ActivityId);

        builder.Property(x => x.ActivityType).HasMaxLength(50).IsUnicode(false).IsRequired();

        builder.HasOne(x => x.Lead)
            .WithMany(x => x.LeadActivities)
            .HasForeignKey(x => x.LeadId);
    }
}
