using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Domain.Entities;

namespace ProjectMarketThachCao.Persistence.DbContexts;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    public DbSet<Customer> Customers => Set<Customer>();

    public DbSet<Contractor> Contractors => Set<Contractor>();

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public DbSet<Province> Provinces => Set<Province>();

    public DbSet<District> Districts => Set<District>();

    public DbSet<Ward> Wards => Set<Ward>();

    public DbSet<Service> Services => Set<Service>();

    public DbSet<ContractorService> ContractorServices => Set<ContractorService>();

    public DbSet<ContractorStatistic> ContractorStatistics => Set<ContractorStatistic>();

    public DbSet<CustomerRequest> CustomerRequests => Set<CustomerRequest>();

    public DbSet<Lead> Leads => Set<Lead>();

    public DbSet<LeadActivity> LeadActivities => Set<LeadActivity>();

    public DbSet<Quote> Quotes => Set<Quote>();

    public DbSet<QuoteItem> QuoteItems => Set<QuoteItem>();

    public DbSet<Contract> Contracts => Set<Contract>();



    public DbSet<TaskTemplate> TaskTemplates => Set<TaskTemplate>();

    public DbSet<Project> Projects => Set<Project>();

    public DbSet<ProjectTask> ProjectTasks => Set<ProjectTask>();

    public DbSet<ProjectLog> ProjectLogs => Set<ProjectLog>();

    public DbSet<PaymentSchedule> PaymentSchedules => Set<PaymentSchedule>();

    public DbSet<Payment> Payments => Set<Payment>();

    public DbSet<Review> Reviews => Set<Review>();

    public DbSet<Warranty> Warranties => Set<Warranty>();

    public DbSet<WarrantyTicket> WarrantyTickets => Set<WarrantyTicket>();

    public DbSet<Notification> Notifications => Set<Notification>();

    public DbSet<Attachment> Attachments => Set<Attachment>();

    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<ChatRoom> ChatRooms => Set<ChatRoom>();

    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();



    public DbSet<MaterialCategory> MaterialCategories => Set<MaterialCategory>();

    public DbSet<Material> Materials => Set<Material>();

    public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();
    

    public DbSet<ConstructionType> ConstructionTypes => Set<ConstructionType>();
    
    public DbSet<ConstructionMaterialNorm> ConstructionMaterialNorms => Set<ConstructionMaterialNorm>();

    public DbSet<MaterialNorm> MaterialNorms => Set<MaterialNorm>();
    public DbSet<InternalEstimate> InternalEstimates => Set<InternalEstimate>();
    public DbSet<InternalEstimateItem> InternalEstimateItems => Set<InternalEstimateItem>();

    public DbSet<Wallet> Wallets => Set<Wallet>();
    public DbSet<WalletTransaction> WalletTransactions => Set<WalletTransaction>();

    public DbSet<PortfolioProject> PortfolioProjects => Set<PortfolioProject>();
    public DbSet<PortfolioImage> PortfolioImages => Set<PortfolioImage>();
    public DbSet<Dispute> Disputes => Set<Dispute>();
    
    public DbSet<KycProfile> KycProfiles => Set<KycProfile>();
    
    public DbSet<AdvertisementPackage> AdvertisementPackages => Set<AdvertisementPackage>();
    public DbSet<ContractorSubscription> ContractorSubscriptions => Set<ContractorSubscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(ApplicationDbContext).Assembly);

        // Fix decimal warnings
        modelBuilder.Entity<InternalEstimate>().Property(e => e.ExpectedProfit).HasPrecision(18, 2);
        modelBuilder.Entity<InternalEstimate>().Property(e => e.LaborCost).HasPrecision(18, 2);
        modelBuilder.Entity<InternalEstimate>().Property(e => e.TotalMaterialCost).HasPrecision(18, 2);
        
        modelBuilder.Entity<InternalEstimateItem>().Property(e => e.TotalPrice).HasPrecision(18, 2);
        modelBuilder.Entity<InternalEstimateItem>().Property(e => e.UnitPrice).HasPrecision(18, 2);
        
        modelBuilder.Entity<Material>().Property(e => e.UnitPrice).HasPrecision(18, 2);
        modelBuilder.Entity<Material>().Property(e => e.Quantity).HasPrecision(18, 2);
        
        modelBuilder.Entity<InventoryTransaction>().Property(e => e.Quantity).HasPrecision(18, 2);
        modelBuilder.Entity<InventoryTransaction>().Property(e => e.UnitPrice).HasPrecision(18, 2);
        
        modelBuilder.Entity<PortfolioProject>().Property(e => e.TotalArea).HasPrecision(18, 2);
        modelBuilder.Entity<PortfolioProject>().Property(e => e.TotalCost).HasPrecision(18, 2);
        
        modelBuilder.Entity<Wallet>().Property(e => e.Balance).HasPrecision(18, 2);
        
        modelBuilder.Entity<WalletTransaction>().Property(e => e.Amount).HasPrecision(18, 2);

        base.OnModelCreating(modelBuilder);
    }
}
