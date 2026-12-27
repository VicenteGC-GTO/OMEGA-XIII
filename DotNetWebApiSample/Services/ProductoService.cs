using Microsoft.EntityFrameworkCore;

public class ProductoService : IProductoService
{
    private readonly AppDbContext _context;

    public ProductoService(AppDbContext context)
    {
        _context = context;
    }


    public async Task<List<Producto>> ObtenerProductos()
    {
        return await _context.Productos.ToListAsync();
    }

    public async Task<Producto?> ObtenerProductoPorId(int id)
    {
        return await _context.Productos.FirstOrDefaultAsync(p => p.Id == id);
    }


    public async Task<Producto?> CrearProducto(Producto producto)
    {
        if (!ValidarProducto(producto))
        {
            return null;
        }

        _context.Productos.Add(producto);

        await _context.SaveChangesAsync();

        return producto;
    }

    public async Task<Producto?> ActualizarProducto(int id, Producto producto)
    {
        var productoExistente = await _context.Productos.FirstOrDefaultAsync(p => p.Id == id);

        if (productoExistente == null)
        {
            return null;
        }

        if (!ValidarProducto(producto))
        {
            return null;
        }

        productoExistente.Nombre = producto.Nombre;
        productoExistente.Tipo = producto.Tipo;
        productoExistente.Precio = producto.Precio;
        productoExistente.Stock = producto.Stock;

        await _context.SaveChangesAsync();

        return productoExistente;
    }

    public async Task<bool> EliminarProducto(int id)
{
    var producto = await _context.Productos
        .FirstOrDefaultAsync(p => p.Id == id);

    if (producto == null)
    {
        return false;
    }

    bool tieneVentas = await _context.DetalleVentas
        .AnyAsync(d => d.ProductoId == id);

    if (tieneVentas)
    {
        throw new InvalidOperationException(
            "No se puede eliminar el producto porque está asociado a una venta."
        );
    }

    _context.Productos.Remove(producto);

    try
    {
        await _context.SaveChangesAsync();
    }
    catch (DbUpdateException ex) when (
        ex.InnerException is Microsoft.Data.SqlClient.SqlException sql
        && sql.Number == 547)
    {
        _context.Entry(producto).State = EntityState.Unchanged;

        throw new InvalidOperationException(
            "No se puede eliminar el producto porque tiene registros asociados.",
            ex
        );
    }

    return true;
}

    private bool ValidarProducto(Producto producto)
    {
        if (producto.Precio <= 0)
        {
            return false;
        }

        if (producto.Stock < 0)
        {
            return false;
        }

        if (string.IsNullOrWhiteSpace(producto.Nombre))
        {
            return false;
        }

        if (string.IsNullOrWhiteSpace(producto.Tipo))
        {
            return false;
        }

        return true;
    }

}