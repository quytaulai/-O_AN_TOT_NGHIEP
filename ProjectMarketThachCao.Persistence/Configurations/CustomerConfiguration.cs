using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.ToTable("Customers");

        builder.HasKey(x => x.CustomerId);

        builder.HasOne(x => x.User)
            .WithOne()
            .HasForeignKey<Customer>(x => x.UserId);

        builder.Property(x => x.ProvinceCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.DistrictCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.WardCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.StreetAddress).HasMaxLength(255);

        builder.HasOne(x => x.Province)
            .WithMany()
            .HasForeignKey(x => x.ProvinceCode);

        builder.HasOne(x => x.District)
            .WithMany()
            .HasForeignKey(x => x.DistrictCode);

        builder.HasOne(x => x.Ward)
            .WithMany()
            .HasForeignKey(x => x.WardCode);
    }
}