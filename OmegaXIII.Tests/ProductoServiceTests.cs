using Xunit;
using Microsoft.EntityFrameworkCore;

public class ProductoServiceTests
{
    private AppDbContext CrearContexto()
    {
        var opciones = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(opciones);
    }

    [Fact]
    public async Task CrearProducto_DatosValidos_DebeGuardar()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 20
        };

        // Act
        var resultado = await servicio.CrearProducto(producto);

        // Assert
        Assert.NotNull(resultado);
        Assert.Equal("Creatina", resultado.Nombre);
        Assert.Single(contexto.Productos);
    }

    [Fact]
    public async Task CrearProducto_PrecioNegativo_DebeRechazar()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = -450m,
            Stock = 20
        };

        // Act
        var resultado = await servicio.CrearProducto(producto);

        // Assert
        Assert.Null(resultado);
        Assert.Empty(contexto.Productos);
    }

    [Theory]
    [InlineData("Creatina", "Suplemento", -450, 20)]
    [InlineData("Creatina", "Suplemento", 0, 20)]
    [InlineData("Creatina", "Suplemento", 450, -5)]
    [InlineData("", "Suplemento", 450, 20)]
    [InlineData("Creatina", "", 450, 20)]
    [InlineData("   ", "Suplemento", 450, 20)]
    public async Task CrearProducto_DatosInvalidos_DebeRechazar(
    string nombre, string tipo, int precio, int stock)
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = new Producto
        {
            Nombre = nombre,
            Tipo = tipo,
            Precio = precio,
            Stock = stock
        };

        // Act
        var resultado = await servicio.CrearProducto(producto);

        // Assert
        Assert.Null(resultado);
        Assert.Empty(contexto.Productos);
    }

    [Fact]
    public async Task CrearProducto_StockCero_DebeGuardar()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 0
        };

        // Act
        var resultado = await servicio.CrearProducto(producto);

        // Assert
        Assert.NotNull(resultado);
        Assert.Equal(0, resultado.Stock);
        Assert.Single(contexto.Productos);
    }

    [Fact]
    public async Task ObtenerProductos_DebeRetornarLista()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        await servicio.CrearProducto(new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 20
        });

        // Act
        var resultado = await servicio.ObtenerProductos();

        // Assert
        Assert.Single(resultado);
        Assert.Equal("Creatina", resultado[0].Nombre);
    }

    [Fact]
    public async Task ObtenerProductoPorId_Inexistente_DebeRetornarNull()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        // Act
        var resultado = await servicio.ObtenerProductoPorId(999);

        // Assert
        Assert.Null(resultado);
    }

    [Fact]
    public async Task ActualizarProducto_DebeModificarDatos()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = await servicio.CrearProducto(new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 20
        });

        Assert.NotNull(producto);

        var nuevosDatos = new Producto
        {
            Nombre = "Creatina Premium",
            Tipo = "Suplemento",
            Precio = 550m,
            Stock = 30
        };

        // Act
        var resultado = await servicio.ActualizarProducto(
            producto.Id, nuevosDatos);

        // Assert
        Assert.NotNull(resultado);
        Assert.Equal(producto.Id, resultado.Id);
        Assert.Equal("Creatina Premium", resultado.Nombre);
        Assert.Equal(550m, resultado.Precio);
        Assert.Equal(30, resultado.Stock);

        contexto.ChangeTracker.Clear();

        var guardado = await servicio.ObtenerProductoPorId(producto.Id);

        Assert.NotNull(guardado);
        Assert.Equal(550m, guardado.Precio);
        Assert.Equal(30, guardado.Stock);
    }

    [Fact]
    public async Task EliminarProducto_Existente_DebeEliminar()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = await servicio.CrearProducto(new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 20
        });

        Assert.NotNull(producto);

        // Act
        bool resultado = await servicio.EliminarProducto(producto.Id);

        // Assert
        Assert.True(resultado);
        Assert.Empty(contexto.Productos);
    }

    [Fact]
    public async Task EliminarProducto_Inexistente_DebeRetornarFalse()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        // Act
        bool resultado = await servicio.EliminarProducto(999);

        // Assert
        Assert.False(resultado);
    }

    [Fact]
    public async Task ActualizarProducto_Inexistente_DebeRetornarNull()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 20
        };

        // Act
        var resultado = await servicio.ActualizarProducto(
            999, producto);

        // Assert
        Assert.Null(resultado);
        Assert.Empty(contexto.Productos);
    }

    [Fact]
    public async Task ActualizarProducto_DatosInvalidos_NoDebeModificar()
    {
        // Arrange
        using var contexto = CrearContexto();
        var servicio = new ProductoService(contexto);

        var producto = await servicio.CrearProducto(new Producto
        {
            Nombre = "Creatina",
            Tipo = "Suplemento",
            Precio = 450m,
            Stock = 20
        });

        Assert.NotNull(producto);

        var nuevosDatos = new Producto
        {
            Nombre = "Creatina Premium",
            Tipo = "Suplemento",
            Precio = -550m,
            Stock = 30
        };

        // Act
        var resultado = await servicio.ActualizarProducto(
            producto.Id, nuevosDatos);

        // Assert
        Assert.Null(resultado);

        contexto.ChangeTracker.Clear();

        var guardado = await servicio.ObtenerProductoPorId(producto.Id);

        Assert.NotNull(guardado);
        Assert.Equal("Creatina", guardado.Nombre);
        Assert.Equal(450m, guardado.Precio);
        Assert.Equal(20, guardado.Stock);
    }
    [Fact]
public async Task EliminarProducto_ConVentas_DebeRechazar()
{
    // Arrange
    using var contexto = CrearContexto();

    var servicio = new ProductoService(contexto);

    var producto = await servicio.CrearProducto(new Producto
    {
        Nombre = "Creatina",
        Tipo = "Suplemento",
        Precio = 450m,
        Stock = 20
    });

    Assert.NotNull(producto);

    var venta = new Venta
    {
        FechaVenta = DateTime.Now
    };

    contexto.Ventas.Add(venta);
    await contexto.SaveChangesAsync();

    contexto.DetalleVentas.Add(new DetalleVenta
    {
        VentaId = venta.VentaId,
        ProductoId = producto.Id,
        Cantidad = 2,
        PrecioUnitario = 450m
    });

    await contexto.SaveChangesAsync();

    contexto.ChangeTracker.Clear();

    // Act
    var excepcion = await Assert.ThrowsAsync<
        InvalidOperationException>(
        () => servicio.EliminarProducto(producto.Id)
    );

    // Assert
    Assert.Contains("asociado a una venta", excepcion.Message);

    Assert.Single(contexto.Productos);
    Assert.Single(contexto.Ventas);
    Assert.Single(contexto.DetalleVentas);
}

[Fact]
public async Task EliminarProducto_SinVentas_DebePermitirEliminar()
{
    // Arrange
    using var contexto = CrearContexto();

    var servicio = new ProductoService(contexto);

    var producto = await servicio.CrearProducto(new Producto
    {
        Nombre = "Guantes",
        Tipo = "Accesorio",
        Precio = 250m,
        Stock = 10
    });

    Assert.NotNull(producto);

    // Act
    bool eliminado = await servicio.EliminarProducto(producto.Id);

    // Assert
    Assert.True(eliminado);
    Assert.Empty(contexto.Productos);
    Assert.Empty(contexto.DetalleVentas);
}

}
