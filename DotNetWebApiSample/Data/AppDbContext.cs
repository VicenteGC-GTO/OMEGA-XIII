using Microsoft.EntityFrameworkCore;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
    : base(options)
    {
    }
    public DbSet<Producto> Productos { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    base.OnModelCreating(modelBuilder);
    modelBuilder.Entity<Producto>()
    .Property(p => p.Id)
    .HasColumnName("ProductoId");

    modelBuilder.Entity<Producto>()
    .Property(p => p.Nombre)
    .HasMaxLength(100)
    .IsRequired();

    modelBuilder.Entity<Producto>()
    .Property(p => p.Tipo)
    .HasMaxLength(50)
    .IsRequired();

    modelBuilder.Entity<Producto>()
    .Property(p => p.Precio)
    .HasPrecision(10, 2);
}

}