using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class DistrictConfiguration : IEntityTypeConfiguration<District>
{
    public void Configure(EntityTypeBuilder<District> builder)
    {
        builder.ToTable("Districts");
        builder.HasKey(x => x.DistrictCode);
        builder.Property(x => x.DistrictCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.ProvinceCode).HasMaxLength(20).IsUnicode(false).IsRequired();
        builder.Property(x => x.DistrictName).HasMaxLength(255).IsRequired();

        builder.HasOne(x => x.Province)
            .WithMany(x => x.Districts)
            .HasForeignKey(x => x.ProvinceCode);
    }
}
