# OMEGA XIII — Inventory Management System

Sistema de gestión de inventario desarrollado con ASP.NET Core Web API, SQL Server y una interfaz web personalizada inspirada en el anime Bleach.

## Capturas de pantalla

### Autenticación JWT

![Inicio de sesión](docs/screenshots/login.webp)

### Dashboard de inventario

![Dashboard](docs/screenshots/dashboard.webp)

### Registro de productos

![Registro de productos](docs/screenshots/registro.webp)

### Personalización visual

El sistema cuenta con 21 temáticas visuales dinámicas, con paletas de colores, emblemas y efectos de partículas personalizados.

| Temática dorada | Temática Byakuya |
|---|---|
| ![Tema dorado](docs/screenshots/tema-dorado.webp) | ![Tema Byakuya](docs/screenshots/tema-byakuya.webp) |


## Características

- Registro, consulta, actualización y eliminación de productos.
- Dashboard con indicadores de inventario.
- Búsqueda de productos y alertas de stock bajo.
- Autenticación y autorización mediante JWT.
- Validación de reglas de negocio.
- Manejo centralizado de excepciones.
- Interfaz responsiva con 21 temáticas visuales.
- 27 pruebas automatizadas con xUnit.

## Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| C# | Lenguaje de programación |
| .NET 10 | Plataforma de desarrollo |
| ASP.NET Core Web API | Backend y servicios REST |
| Entity Framework Core | Acceso a datos |
| SQL Server | Persistencia de información |
| JWT | Autenticación y autorización |
| HTML, CSS y JavaScript | Frontend |
| xUnit | Pruebas automatizadas |
| Git | Control de versiones |

## Arquitectura

El proyecto utiliza una arquitectura por capas, separando las responsabilidades de presentación, lógica de negocio y acceso a datos.

Frontend
    |
    v
Controllers
    |
    v
Services / Interfaces
    |
    v
Entity Framework Core
    |
    v
SQL Server
```

Se utilizan principios SOLID, inyección de dependencias, DTOs y programación asíncrona mediante async/await.

## Estructura del proyecto

PruebaOmega/
├── DotNetWebApiSample/
│   ├── Controllers/
│   ├── DTOs/
│   ├── Data/
│   ├── Middleware/
│   ├── Models/
│   ├── Services/
│   ├── wwwroot/
│   ├── ProductosController.cs
│   ├── Program.cs
│   └── appsettings.json
├── OmegaXIII.Tests/
├── .gitignore
└── README.md

## Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /auth/login | Iniciar sesión |
| GET | /productos | Consultar productos |
| GET | /productos/{id} | Consultar un producto |
| POST | /productos | Registrar un producto |
| PUT | /productos/{id} | Actualizar un producto |
| DELETE | /productos/{id} | Eliminar un producto |

Los endpoints de productos requieren un token JWT válido.

## Requisitos

- SDK de .NET 10.
- SQL Server.
- Git.
- Visual Studio Code o Visual Studio.

## Configuración de la base de datos

Ejecutar las siguientes instrucciones en SQL Server:

```sql
CREATE DATABASE OMEGA_XIII;
GO

USE OMEGA_XIII;
GO

CREATE TABLE dbo.Productos (
    ProductoId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Tipo NVARCHAR(50) NOT NULL,
    Precio DECIMAL(10,2) NOT NULL,
    Stock INT NOT NULL
);

Ajustar la cadena de conexión en appsettings.json según el entorno local.

## Configuración de autenticación

Desde la carpeta DotNetWebApiSample, configurar las credenciales de desarrollo mediante User Secrets.

dotnet user-secrets init

dotnet user-secrets set "Auth:Usuario" "admin"

$password = Read-Host "Contraseña de desarrollo"
dotnet user-secrets set "Auth:Password" "$password"
Remove-Variable password

$key = [Convert]::ToBase64String(
    [System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
)

dotnet user-secrets set "Jwt:Key" "$key"
Remove-Variable key
```

No incluir credenciales reales ni claves privadas en el repositorio.

## Ejecutar la aplicación

Desde la raíz del repositorio:

cd DotNetWebApiSample
dotnet restore
dotnet run


Abrir en el navegador la dirección indicada en la terminal.

## Pruebas automatizadas

Desde la raíz del repositorio:

dotnet test OmegaXIII.Tests/OmegaXIII.Tests.csproj

Resultado verificado:

- Total: 27 pruebas.
- Aprobadas: 27.
- Fallidas: 0.

Las pruebas incluyen validaciones de negocio, operaciones CRUD del servicio, escenarios negativos e integración HTTP con autenticación JWT.

Se utiliza Entity Framework Core InMemory para aislar las pruebas de la base de datos real.

## Mejoras futuras

- Gestión de usuarios y roles persistentes.
- Almacenamiento seguro de contraseñas mediante hashing.
- Pruebas de integración con SQL Server.
- Medición de cobertura de código.
- Automatización CI/CD.
- Pruebas de expiración de tokens.

## Autor

Vicente Gordillo

Proyecto de portafolio orientado al desarrollo backend con C# y .NET.

## Aviso

Proyecto educativo e independiente. Las referencias visuales a Bleach pertenecen a sus respectivos titulares. No existe afiliación oficial con la franquicia.
