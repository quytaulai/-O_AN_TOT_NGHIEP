using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class ContractConfiguration : IEntityTypeConfiguration<Contract>
{
    public void Configure(EntityTypeBuilder<Contract> builder)
    {
        builder.ToTable("Contracts");
        builder.HasKey(x => x.ContractId);

        builder.Property(x => x.ContractNo).HasMaxLength(50).IsUnicode(false).IsRequired();
        builder.HasIndex(x => x.ContractNo).IsUnique();

        builder.Property(x => x.TotalAmount).HasPrecision(18, 2);

        builder.HasOne(x => x.Quote)
            .WithOne(x => x.Contract)
            .HasForeignKey<Contract>(x => x.QuoteId);
    }
}
