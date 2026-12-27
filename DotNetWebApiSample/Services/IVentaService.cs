public interface IVentaService
{
    Task<Venta> CrearVenta(CrearVentaDTO dto);

    Task<List<VentaHistorialDTO>> ObtenerVentas();
}