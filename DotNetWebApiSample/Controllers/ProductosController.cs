using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Authorize]
[Route("productos")]

public class ProductosController : ControllerBase
{
    private readonly IProductoService _servicio;

    public ProductosController(IProductoService servicio)


    {
        _servicio = servicio;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerProductos()
    {
        return Ok(await _servicio.ObtenerProductos());
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> ObtenerProductoPorId(int id)
    {
        var producto = await _servicio.ObtenerProductoPorId(id);

        if (producto == null)
        {
            return NotFound();
        }

        return Ok(producto);
    }

    [HttpPost]
    public async Task<IActionResult> CrearProducto(CrearProductoDTO dto)
    {
        var producto = new Producto
        {
            Nombre = dto.Nombre,
            Tipo = dto.Tipo,
            Precio = dto.Precio,
            Stock = dto.Stock
        };


        var productoCreado = await _servicio.CrearProducto(producto);

        if (productoCreado == null)
        {
            return BadRequest("Los datos del producto son incorrectos");
        }

        return Created($"/productos/{productoCreado.Id}", productoCreado);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> ActualizarProducto(int id, ActualizarProductoDTO dto)
    {
        var productoExistente = await _servicio.ObtenerProductoPorId(id);

        if (productoExistente == null)
        {
            return NotFound();
        }

        var producto = new Producto
        {
            Nombre = dto.Nombre,
            Tipo = dto.Tipo,
            Precio = dto.Precio,
            Stock = dto.Stock
        };

        var productoActualizado = await _servicio.ActualizarProducto(id, producto);

        if (productoActualizado == null)
        {
            return BadRequest("Los datos del producto son incorrectos");
        }

        return Ok(productoActualizado);
    }

    [HttpDelete("{id:int}")]
public async Task<IActionResult> EliminarProducto(int id)
{
    try
    {
        bool eliminado = await _servicio.EliminarProducto(id);

        if (!eliminado)
        {
            return NotFound(new
            {
                mensaje = "El producto no existe."
            });
        }

        return NoContent();
    }
    catch (InvalidOperationException ex)
    {
        return Conflict(new
        {
            mensaje = ex.Message
        });
    }
}
}