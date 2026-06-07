using System;
using System.IO;
using System.Linq;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using ProjectMarketThachCao.Persistence.DbContexts;
using ProjectMarketThachCao.Domain.Entities;

namespace TestApp
{
    class Program
    {
        static void Main(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
            optionsBuilder.UseSqlServer(""Server=localhost;Database=ProjectMarketThachCao_DB;Trusted_Connection=True;TrustServerCertificate=True;"");
            using (var context = new ApplicationDbContext(optionsBuilder.Options))
            {
                var projects = context.Projects
                    .Include(p => p.Contract).ThenInclude(c => c.Quote).ThenInclude(q => q.CustomerRequest)
                    .ToList();
                Console.WriteLine(""Total Projects: "" + projects.Count);
                foreach (var p in projects) {
                    Console.WriteLine($""Project {p.ProjectId} - Contract {p.ContractId} - Customer {p.CustomerId} - Contractor {p.ContractorId}"");
                }
            }
        }
    }
}
