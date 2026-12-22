using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

public class OmegaWebApplicationFactory
    : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(
        IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureAppConfiguration((context, config) =>
        {
            config.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["Auth:Usuario"] = "admin_test",
                    ["Auth:Password"] = "OmegaTest123",
                    ["Jwt:Issuer"] = "OmegaTest",
                    ["Jwt:Audience"] = "OmegaTestClient",
                    ["Jwt:ExpirationMinutes"] = "60",
                    ["Jwt:Key"] = Convert.ToBase64String(
                        System.Security.Cryptography
                            .RandomNumberGenerator.GetBytes(32))
                });
        });

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<AppDbContext>();

            services.RemoveAll<DbContextOptions<AppDbContext>>();

            services.RemoveAll<
                IDbContextOptionsConfiguration<AppDbContext>>();

            services.AddDbContext<AppDbContext>(options =>
                options.UseInMemoryDatabase("Omega_" + databaseId));
        });
    }

    private readonly string databaseId =
        Guid.NewGuid().ToString();
}