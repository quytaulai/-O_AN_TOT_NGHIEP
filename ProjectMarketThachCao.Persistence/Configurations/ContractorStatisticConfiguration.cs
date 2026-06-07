using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class ContractorStatisticConfiguration : IEntityTypeConfiguration<ContractorStatistic>
{
    public void Configure(EntityTypeBuilder<ContractorStatistic> builder)
    {
        builder.ToTable("ContractorStatistics");
        builder.HasKey(x => x.ContractorId);
        
        builder.Property(x => x.AverageRating).HasPrecision(3, 2);
        builder.Property(x => x.TotalRevenue).HasPrecision(18, 2);
        builder.Property(x => x.ComplaintRate).HasPrecision(5, 2);
        builder.Property(x => x.ContractorScore).HasPrecision(5, 2);

        builder.HasOne(x => x.Contractor)
            .WithOne()
            .HasForeignKey<ContractorStatistic>(x => x.ContractorId);
    }
}
