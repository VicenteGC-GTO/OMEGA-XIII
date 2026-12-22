using Xunit;

public class ProductoTests
{
    [Fact]
    public void Producto_DebeConservarSusDatos()
    {
        // Arrange
        var producto = new Producto
        {
            Id = 1,
            Nombre = "Proteina Whey",
            Tipo = "Suplemento",
            Precio = 499.90m,
            Stock = 10
        };

        // Act
        decimal precio = producto.Precio;

        // Assert
        Assert.Equal(499.90m, precio);
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(5, true)]
    [InlineData(9, true)]
    [InlineData(10, false)]
    [InlineData(25, false)]
    public void Producto_DetectarStockBajo(
        int stock, bool esperado)
    {
        // Arrange
        var producto = new Producto
        {
            Stock = stock
        };

        // Act
        bool resultado = producto.Stock < 10;

        // Assert
        Assert.Equal(esperado, resultado);
    }
}