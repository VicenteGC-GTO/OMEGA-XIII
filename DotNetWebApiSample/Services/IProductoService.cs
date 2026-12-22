public interface IProductoService
{
    Task<List<Producto>> ObtenerProductos();

    Task<Producto?> ObtenerProductoPorId(int id);

    Task<Producto?> CrearProducto(Producto producto);

    Task<Producto?> ActualizarProducto(int id, Producto producto);
    Task<bool> EliminarProducto(int id);
}