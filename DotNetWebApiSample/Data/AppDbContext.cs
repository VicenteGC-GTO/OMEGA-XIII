using Microsoft.EntityFrameworkCore;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Producto> Productos { get; set; }
    public DbSet<Venta> Ventas { get; set; }
    public DbSet<DetalleVenta> DetalleVentas { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configuración de productos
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

        // Configuración de ventas
        modelBuilder.Entity<Venta>()
            .ToTable("Ventas");

        if (Database.ProviderName == "Microsoft.EntityFrameworkCore.Sqlite")
{
    modelBuilder.Entity<Venta>()
        .Property(v => v.FechaVenta)
        .HasDefaultValueSql("CURRENT_TIMESTAMP");
}
else
{
    modelBuilder.Entity<Venta>()
        .Property(v => v.FechaVenta)
        .HasDefaultValueSql("SYSDATETIME()");
}

        // Configuración de detalles de venta
        modelBuilder.Entity<DetalleVenta>()
            .ToTable("DetalleVenta");

        modelBuilder.Entity<DetalleVenta>()
            .Property(d => d.PrecioUnitario)
            .HasPrecision(10, 2);

        // Relaciones entre tablas
        modelBuilder.Entity<DetalleVenta>()
            .HasOne<Venta>()
            .WithMany()
            .HasForeignKey(d => d.VentaId)
            .OnDelete(DeleteBehavior.NoAction);

        modelBuilder.Entity<DetalleVenta>()
            .HasOne<Producto>()
            .WithMany()
            .HasForeignKey(d => d.ProductoId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}