using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class ContractorServiceConfiguration : IEntityTypeConfiguration<ContractorService>
{
    public void Configure(EntityTypeBuilder<ContractorService> builder)
    {
        builder.ToTable("ContractorServices");
        builder.HasKey(x => new { x.ContractorId, x.ServiceId });

        builder.HasOne(x => x.Contractor)
            .WithMany(x => x.ContractorServices)
            .HasForeignKey(x => x.ContractorId);

        builder.HasOne(x => x.Service)
            .WithMany(x => x.ContractorServices)
            .HasForeignKey(x => x.ServiceId);
    }
}
