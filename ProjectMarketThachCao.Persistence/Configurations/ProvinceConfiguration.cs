using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class ProvinceConfiguration : IEntityTypeConfiguration<Province>
{
    public void Configure(EntityTypeBuilder<Province> builder)
    {
        builder.ToTable("Provinces");
        builder.HasKey(x => x.ProvinceCode);
        builder.Property(x => x.ProvinceCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.ProvinceName).HasMaxLength(255).IsRequired();
    }
}
