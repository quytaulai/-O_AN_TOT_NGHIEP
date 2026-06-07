using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class WardConfiguration : IEntityTypeConfiguration<Ward>
{
    public void Configure(EntityTypeBuilder<Ward> builder)
    {
        builder.ToTable("Wards");
        builder.HasKey(x => x.WardCode);
        builder.Property(x => x.WardCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.DistrictCode).HasMaxLength(20).IsUnicode(false).IsRequired();
        builder.Property(x => x.WardName).HasMaxLength(255).IsRequired();

        builder.HasOne(x => x.District)
            .WithMany(x => x.Wards)
            .HasForeignKey(x => x.DistrictCode);
    }
}
