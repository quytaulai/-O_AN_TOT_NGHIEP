using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.Configurations;

public class ProjectTaskConfiguration : IEntityTypeConfiguration<ProjectTask>
{
    public void Configure(EntityTypeBuilder<ProjectTask> builder)
    {
        builder.ToTable("ProjectTasks");
        builder.HasKey(x => x.TaskId);

        builder.Property(x => x.CustomTaskName).HasMaxLength(255);

        builder.HasOne(x => x.Project)
            .WithMany(x => x.ProjectTasks)
            .HasForeignKey(x => x.ProjectId);

        builder.HasOne(x => x.TaskTemplate)
            .WithMany(x => x.ProjectTasks)
            .HasForeignKey(x => x.TaskTemplateId);
    }
}
