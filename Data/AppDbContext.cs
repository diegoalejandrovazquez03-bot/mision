using Microsoft.EntityFrameworkCore;
using hacker2._0.Models;

namespace hacker2._0.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Person> Persons { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Datos semillas iniciales opcionales
            modelBuilder.Entity<Person>().HasData(
                new Person { Id = 1, FirstName = "Carlos", LastName = "Gómez", DreamProfession = "Astronauta", CreatedAt = DateTime.Now.AddDays(-5) },
                new Person { Id = 2, FirstName = "Valeria", LastName = "Mendoza", DreamProfession = "Desarrolladora de Software", CreatedAt = DateTime.Now.AddDays(-3) },
                new Person { Id = 3, FirstName = "Mateo", LastName = "Rodríguez", DreamProfession = "Médico Cirujano", CreatedAt = DateTime.Now.AddDays(-1) }
            );
        }
    }
}
