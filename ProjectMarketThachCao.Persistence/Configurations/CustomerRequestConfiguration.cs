using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class CustomerRequestConfiguration : IEntityTypeConfiguration<CustomerRequest>
{
    public void Configure(EntityTypeBuilder<CustomerRequest> builder)
    {
        builder.ToTable("CustomerRequests");
        builder.HasKey(x => x.RequestId);
        
        builder.Property(x => x.Title).HasMaxLength(255).IsRequired();
        builder.Property(x => x.Area).HasPrecision(10, 2);
        builder.Property(x => x.Budget).HasPrecision(18, 2);
        builder.Property(x => x.ProvinceCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.DistrictCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.WardCode).HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.StreetAddress).HasMaxLength(255);

        builder.HasOne(x => x.Customer)
            .WithMany()
            .HasForeignKey(x => x.CustomerId);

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
