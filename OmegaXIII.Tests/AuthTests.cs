using Xunit;
using System.Net;
using System.Net.Http.Json;
using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;

public class AuthTests
    : IClassFixture<OmegaWebApplicationFactory>
{
    private readonly HttpClient _client;

    public AuthTests(OmegaWebApplicationFactory factory)
{
    _client = factory.CreateClient(
        new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            AllowAutoRedirect = false
        });
}

    [Fact]
    public async Task Login_Correcto_DebeRetornarToken()
    {
        var respuesta = await _client.PostAsJsonAsync(
            "/auth/login",
            new
            {
                usuario = "admin_test",
                password = "OmegaTest123"
            });

        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);

        var datos = await respuesta.Content
            .ReadFromJsonAsync<JsonElement>();

        var token = datos.GetProperty("token").GetString();

        Assert.False(string.IsNullOrWhiteSpace(token));
    }

    [Fact]
    public async Task Login_Incorrecto_DebeRetornar401()
    {
        var respuesta = await _client.PostAsJsonAsync(
            "/auth/login",
            new
            {
                usuario = "admin_test",
                password = "incorrecta"
            });

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            respuesta.StatusCode);
    }

    [Fact]
    public async Task Productos_SinToken_DebeRetornar401()
    {
        var respuesta = await _client.GetAsync("/productos");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            respuesta.StatusCode);
    }

    [Fact]
    public async Task Productos_TokenFalso_DebeRetornar401()
    {
        using var solicitud = new HttpRequestMessage(
            HttpMethod.Get, "/productos");

        solicitud.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer", "token-falso");

        var respuesta = await _client.SendAsync(solicitud);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            respuesta.StatusCode);
    }

    [Fact]
    public async Task Productos_TokenValido_DebeRetornar200()
    {
        var login = await _client.PostAsJsonAsync(
            "/auth/login",
            new
            {
                usuario = "admin_test",
                password = "OmegaTest123"
            });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        var datos = await login.Content
            .ReadFromJsonAsync<JsonElement>();

        var token = datos.GetProperty("token").GetString();

        using var solicitud = new HttpRequestMessage(
            HttpMethod.Get, "/productos");

        solicitud.Headers.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var respuesta = await _client.SendAsync(solicitud);

        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);
    }
}