public class VentaHistorialDTO
{
    public int VentaId { get; set; }

    public DateTime FechaVenta { get; set; }

    public decimal Total { get; set; }

    public List<DetalleVentaHistorialDTO> Productos { get; set; } = new();
}

public class DetalleVentaHistorialDTO
{
    public int ProductoId { get; set; }

    public string Nombre { get; set; } = string.Empty;

    public int Cantidad { get; set; }

    public decimal PrecioUnitario { get; set; }

    public decimal Subtotal { get; set; }
}