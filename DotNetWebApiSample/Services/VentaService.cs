using Microsoft.EntityFrameworkCore;

public class VentaService : IVentaService
{
    private readonly AppDbContext _context;

    public VentaService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<VentaHistorialDTO>> ObtenerVentas()
    {
        var registros = await (
            from v in _context.Ventas
            join d in _context.DetalleVentas
                on v.VentaId equals d.VentaId
            join p in _context.Productos
                on d.ProductoId equals p.Id
            orderby v.FechaVenta descending
            select new
            {
                v.VentaId,
                v.FechaVenta,
                d.ProductoId,
                p.Nombre,
                d.Cantidad,
                d.PrecioUnitario,
                Subtotal = d.Cantidad * d.PrecioUnitario
            }
        ).ToListAsync();

        return registros
            .GroupBy(r => new { r.VentaId, r.FechaVenta })
            .Select(g => new VentaHistorialDTO
            {
                VentaId = g.Key.VentaId,
                FechaVenta = g.Key.FechaVenta,
                Total = g.Sum(r => r.Subtotal),

                Productos = g.Select(r =>
                    new DetalleVentaHistorialDTO
                    {
                        ProductoId = r.ProductoId,
                        Nombre = r.Nombre,
                        Cantidad = r.Cantidad,
                        PrecioUnitario = r.PrecioUnitario,
                        Subtotal = r.Subtotal
                    }).ToList()
            }).ToList();
    }

    public async Task<Venta> CrearVenta(CrearVentaDTO dto)
    {
        await using var transaccion =
            await _context.Database.BeginTransactionAsync();

        try
        {
            if (dto.Productos == null || dto.Productos.Count == 0)
            {
                throw new InvalidOperationException(
                    "La venta debe contener al menos un producto");
            }

            foreach (var detalle in dto.Productos)
            {
                if (detalle.ProductoId <= 0 || detalle.Cantidad <= 0)
                {
                    throw new InvalidOperationException(
                        "El ID y la cantidad deben ser mayores a cero");
                }
            }

            var productosSolicitados = dto.Productos
                .GroupBy(p => p.ProductoId)
                .Select(g => new
                {
                    ProductoId = g.Key,
                    Cantidad = g.Sum(p => p.Cantidad)
                })
                .ToList();

            var ids = productosSolicitados
            .Select(p => p.ProductoId)
            .ToList();

            var productos = await _context.Productos
                .Where(p => ids.Contains(p.Id))
                .ToListAsync();

            decimal total = 0;

            foreach (var detalle in productosSolicitados)
            {
                var producto = productos
                    .FirstOrDefault(p => p.Id == detalle.ProductoId);

                if (producto == null)
                {
                    throw new InvalidOperationException(
                        $"El producto {detalle.ProductoId} no existe");
                }

                if (producto.Stock < detalle.Cantidad)
                {
                    throw new InvalidOperationException(
                        $"Stock insuficiente para {producto.Nombre}");
                }

                total += producto.Precio * detalle.Cantidad;
            }

            var venta = new Venta();

            _context.Ventas.Add(venta);

            await _context.SaveChangesAsync();

            foreach (var detalle in productosSolicitados)
            {
                var producto = productos
                    .First(p => p.Id == detalle.ProductoId);

                var detalleVenta = new DetalleVenta
                {
                    VentaId = venta.VentaId,
                    ProductoId = producto.Id,
                    Cantidad = detalle.Cantidad,
                    PrecioUnitario = producto.Precio
                };

                _context.DetalleVentas.Add(detalleVenta);

                var filasAfectadas = await _context.Productos
    .Where(p => p.Id == detalle.ProductoId
        && p.Stock >= detalle.Cantidad)
    .ExecuteUpdateAsync(setters => setters
        .SetProperty(
            p => p.Stock,
            p => p.Stock - detalle.Cantidad));

                if (filasAfectadas == 0)
                {
                    throw new InvalidOperationException(
                        $"Stock insuficiente para {producto.Nombre}");
                }
            }

            await _context.SaveChangesAsync();

            await transaccion.CommitAsync();

            return venta;
        }
        catch
        {
            await transaccion.RollbackAsync();
            throw;
        }
    }
}