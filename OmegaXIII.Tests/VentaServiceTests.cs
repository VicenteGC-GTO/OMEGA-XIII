using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

public class VentaServiceTests : IDisposable
{
    private readonly SqliteConnection _conexion;
    private readonly AppDbContext _context;
    private readonly VentaService _service;

    public VentaServiceTests()
    {
        _conexion = new SqliteConnection("Data Source=:memory:");
        _conexion.Open();

        var opciones = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(_conexion)
            .Options;

        _context = new AppDbContext(opciones);

        _context.Database.EnsureCreated();

        _service = new VentaService(_context);

        _context.Productos.Add(new Producto
        {
            Id = 1,
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 399m,
            Stock = 10
        });

        _context.SaveChanges();
        _context.ChangeTracker.Clear();
    }

    [Fact]
    public async Task CrearVenta_ConDatosValidos_RegistraVenta()
    {
        // Arrange
        var dto = new CrearVentaDTO
        {
            Productos = new List<DetalleVentaDTO>
            {
                new DetalleVentaDTO
                {
                    ProductoId = 1,
                    Cantidad = 2
                }
            }
        };

        // Act
        var venta = await _service.CrearVenta(dto);

        // Assert
        Assert.True(venta.VentaId > 0);

        Assert.Equal(1, await _context.Ventas.CountAsync());

        var detalle = await _context.DetalleVentas.SingleAsync();

        Assert.Equal(1, detalle.ProductoId);
        Assert.Equal(2, detalle.Cantidad);
        Assert.Equal(399m, detalle.PrecioUnitario);
    }

    [Fact]
    public async Task CrearVenta_DescuentaStockCorrectamente()
    {
        // Arrange
        var dto = new CrearVentaDTO
        {
            Productos = new List<DetalleVentaDTO>
            {
                new DetalleVentaDTO
                {
                    ProductoId = 1,
                    Cantidad = 3
                }
            }
        };

        // Act
        await _service.CrearVenta(dto);

        _context.ChangeTracker.Clear();

        var producto = await _context.Productos.FindAsync(1);

        // Assert
        Assert.NotNull(producto);
        Assert.Equal(7, producto.Stock);
    }


    [Fact]
public async Task CrearVenta_StockInsuficiente_LanzaExcepcion()
{
    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 1, Cantidad = 11 }
        }
    };

    await Assert.ThrowsAsync<InvalidOperationException>(
        () => _service.CrearVenta(dto)
    );

    _context.ChangeTracker.Clear();

    var producto = await _context.Productos.FindAsync(1);

    Assert.NotNull(producto);
    Assert.Equal(10, producto.Stock);
    Assert.Empty(await _context.Ventas.ToListAsync());
    Assert.Empty(await _context.DetalleVentas.ToListAsync());
}

[Fact]
public async Task CrearVenta_ProductoInexistente_LanzaExcepcion()
{
    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 999, Cantidad = 1 }
        }
    };

    await Assert.ThrowsAsync<InvalidOperationException>(
        () => _service.CrearVenta(dto)
    );

    Assert.Empty(await _context.Ventas.ToListAsync());
}

[Fact]
public async Task CrearVenta_CantidadNegativa_LanzaExcepcion()
{
    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 1, Cantidad = -2 }
        }
    };

    await Assert.ThrowsAsync<InvalidOperationException>(
        () => _service.CrearVenta(dto)
    );

    Assert.Empty(await _context.Ventas.ToListAsync());
}

[Fact]
public async Task CrearVenta_SinProductos_LanzaExcepcion()
{
    var dto = new CrearVentaDTO();

    await Assert.ThrowsAsync<InvalidOperationException>(
        () => _service.CrearVenta(dto)
    );

    Assert.Empty(await _context.Ventas.ToListAsync());
}

[Fact]
public async Task CrearVenta_ProductosDuplicados_AgrupaCantidades()
{
    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 1, Cantidad = 2 },
            new() { ProductoId = 1, Cantidad = 3 }
        }
    };

    await _service.CrearVenta(dto);

    _context.ChangeTracker.Clear();

    var detalle = await _context.DetalleVentas.SingleAsync();
    var producto = await _context.Productos.FindAsync(1);

    Assert.Equal(5, detalle.Cantidad);

    Assert.NotNull(producto);
    Assert.Equal(5, producto.Stock);
}


[Fact]
public async Task CrearVenta_ErrorDuranteRegistro_RevierteTransaccion()
{
    await _context.Database.ExecuteSqlRawAsync(@"
        CREATE TRIGGER impedir_detalle
        BEFORE INSERT ON DetalleVenta
        BEGIN
            SELECT RAISE(ABORT, 'Error simulado');
        END;
    ");

    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 1, Cantidad = 3 }
        }
    };

    await Assert.ThrowsAsync<DbUpdateException>(
        () => _service.CrearVenta(dto)
    );

    _context.ChangeTracker.Clear();

    var producto = await _context.Productos.FindAsync(1);

    Assert.NotNull(producto);
    Assert.Equal(10, producto.Stock);

    Assert.Empty(await _context.Ventas.ToListAsync());
    Assert.Empty(await _context.DetalleVentas.ToListAsync());
}

[Fact]
public async Task ObtenerVentas_DevuelveHistorialCorrectamente()
{
    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 1, Cantidad = 2 }
        }
    };

    var venta = await _service.CrearVenta(dto);

    _context.ChangeTracker.Clear();

    var historial = await _service.ObtenerVentas();

    var registro = Assert.Single(historial);
    var detalle = Assert.Single(registro.Productos);

    Assert.Equal(venta.VentaId, registro.VentaId);
    Assert.Equal(1, detalle.ProductoId);
    Assert.Equal("Creatina", detalle.Nombre);
    Assert.Equal(2, detalle.Cantidad);
    Assert.Equal(399m, detalle.PrecioUnitario);
}

[Fact]
public async Task ObtenerVentas_CalculaTotalesCorrectamente()
{
    _context.Productos.Add(new Producto
    {
        Id = 2,
        Nombre = "Proteina",
        Tipo = "Suplemento",
        Precio = 300.99m,
        Stock = 10
    });

    await _context.SaveChangesAsync();

    var dto = new CrearVentaDTO
    {
        Productos = new List<DetalleVentaDTO>
        {
            new() { ProductoId = 1, Cantidad = 2 },
            new() { ProductoId = 2, Cantidad = 3 }
        }
    };

    await _service.CrearVenta(dto);

    _context.ChangeTracker.Clear();

    var historial = await _service.ObtenerVentas();

    var venta = Assert.Single(historial);

    Assert.Equal(2, venta.Productos.Count);
    Assert.Equal(1700.97m, venta.Total);

    Assert.Equal(798m,
        venta.Productos.Single(p => p.ProductoId == 1).Subtotal);

    Assert.Equal(902.97m,
        venta.Productos.Single(p => p.ProductoId == 2).Subtotal);
}
    public void Dispose()
    {
        _context.Dispose();
        _conexion.Dispose();
    }
}