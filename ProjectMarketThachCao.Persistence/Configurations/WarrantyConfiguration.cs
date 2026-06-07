using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class WarrantyConfiguration : IEntityTypeConfiguration<Warranty>
{
    public void Configure(EntityTypeBuilder<Warranty> builder)
    {
        builder.ToTable("Warranties");
        builder.HasKey(x => x.WarrantyId);

        builder.HasOne(x => x.Project)
            .WithMany(x => x.Warranties)
            .HasForeignKey(x => x.ProjectId);
    }
}
