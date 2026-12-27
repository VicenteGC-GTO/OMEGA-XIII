using System.ComponentModel.DataAnnotations;

public class CrearVentaDTO
{
    [Required]
    [MinLength(1)]
    public List<DetalleVentaDTO> Productos { get; set; } = new();
}

public class DetalleVentaDTO
{
    [Range(1, int.MaxValue)]
    public int ProductoId { get; set; }

    [Range(1, int.MaxValue)]
    public int Cantidad { get; set; }
}