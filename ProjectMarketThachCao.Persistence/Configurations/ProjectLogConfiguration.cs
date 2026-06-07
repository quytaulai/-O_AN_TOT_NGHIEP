using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class ProjectLogConfiguration : IEntityTypeConfiguration<ProjectLog>
{
    public void Configure(EntityTypeBuilder<ProjectLog> builder)
    {
        builder.ToTable("ProjectLogs");
        builder.HasKey(x => x.LogId);

        builder.Property(x => x.Description).IsRequired();

        builder.HasOne(x => x.Project)
            .WithMany(x => x.ProjectLogs)
            .HasForeignKey(x => x.ProjectId);
    }
}
