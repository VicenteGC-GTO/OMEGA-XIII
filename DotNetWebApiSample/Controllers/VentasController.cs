using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

[ApiController]
[Route("ventas")]
[Authorize]
public class VentasController : ControllerBase
{
    private readonly IVentaService _ventaService;

    public VentasController(IVentaService ventaService)
    {
        _ventaService = ventaService;
    }

    [HttpGet]
public async Task<IActionResult> ObtenerVentas()
{
    var ventas = await _ventaService.ObtenerVentas();  
    

    return Ok(ventas);
}

    [HttpPost]
    public async Task<IActionResult> CrearVenta(CrearVentaDTO dto)
    {
        try
        {
            var venta = await _ventaService.CrearVenta(dto);

            return StatusCode(201, venta);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new
            {
                mensaje = ex.Message
            });
        }
    }
}