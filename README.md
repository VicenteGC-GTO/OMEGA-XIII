# OMEGA XIII — Inventory & Sales Management System

Sistema de gestión de inventario y ventas desarrollado con ASP.NET Core Web API, SQL Server y una interfaz web personalizada inspirada en el anime Bleach.

## Capturas de pantalla

### Autenticación JWT

![Inicio de sesión](docs/screenshots/login.webp)

### Versión de escritorio

#### Dashboard general

![Dashboard con indicadores y gráficas](docs/screenshots/desktop-dashboard.webp)

#### Catálogo de productos

![Catálogo de productos](docs/screenshots/desktop-productos.webp)

#### Control de inventario

![Control de inventario](docs/screenshots/desktop-inventario.webp)

#### Punto de venta

![Catálogo de venta y carrito](docs/screenshots/desktop-ventas.webp)

#### Historial de ventas

![Historial con filtros y detalles](docs/screenshots/desktop-historial.webp)

### Versión móvil

| Dashboard | Productos | Inventario |
|---|---|---|
| ![Dashboard móvil](docs/screenshots/responsive-dashboard.webp) | ![Productos móvil](docs/screenshots/responsive-productos.webp) | ![Inventario móvil](docs/screenshots/responsive-inventario.webp) |

| Punto de venta | Carrito | Historial |
|---|---|---|
| ![Ventas móvil](docs/screenshots/responsive-ventas.webp) | ![Carrito móvil](docs/screenshots/responsive-carrito.webp) | ![Historial móvil](docs/screenshots/responsive-historial.webp) |

### Capturas anteriores

<details>
<summary>Ver dashboard original y registro de productos</summary>

![Dashboard original](docs/screenshots/dashboard.webp)

![Registro de productos](docs/screenshots/registro.webp)

</details>

### Personalización visual

El sistema cuenta con 21 temáticas visuales dinámicas, con paletas de colores, emblemas y efectos de partículas personalizados.

| Temática dorada | Temática Byakuya |
|---|---|
| ![Tema dorado](docs/screenshots/tema-dorado.webp) | ![Tema Byakuya](docs/screenshots/tema-byakuya.webp) |

## Características

### Dashboard y navegación

- Seis indicadores de inventario y ventas.
- Gráfica de distribución de existencias por disponibilidad.
- Ranking de los cinco productos más vendidos por unidades.
- Navegación entre módulos sin recargar la página.

### Gestión de inventario

- Registro, consulta, actualización y eliminación de productos.
- Dashboard con indicadores de inventario.
- Búsqueda y filtrado de productos.
- Alertas de stock bajo y productos agotados.
- Filtros por tipo y disponibilidad.
- Indicadores de valor del inventario a precio de venta, unidades y alertas.
- Barras visuales de existencias.
- Actualización automática de existencias.

### Gestión de ventas

- Catálogo de venta con búsqueda y disponibilidad ajustada a las cantidades del carrito.
- Carrito de compras.
- Modificación de cantidades y eliminación de productos del carrito.
- Cálculo automático de importes.
- Registro de ventas con múltiples productos.
- Validación de existencias disponibles.
- Agrupación de productos duplicados.
- Descuento automático de inventario.
- Transacciones de base de datos.
- Rollback ante errores durante una venta.
- Historial de ventas con detalles por producto.
- Indicadores de ingresos, ventas y unidades vendidas.
- Conservación del precio unitario registrado en cada venta.

### Historial y experiencia de usuario

- Filtros de ventas por intervalo de fechas, producto o número de venta.
- Ordenamiento por fecha e importe.
- Indicadores calculados sobre las ventas filtradas, independientes del dashboard general.
- Detalles desplegables de cada transacción.
- Menú móvil plegable, tarjetas adaptables y desplazamiento horizontal dentro de las tablas.
- 21 temas visuales dinámicos.

### Seguridad y calidad

- Autenticación y autorización mediante JWT.
- Protección de endpoints.
- Gestión de credenciales mediante User Secrets.
- Validación de reglas de negocio.
- Manejo centralizado de excepciones.
- Programación asíncrona.
- Interfaz responsiva con 21 temáticas visuales.
- 37 pruebas automatizadas con xUnit.

## Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| C# | Lenguaje de programación |
| .NET 10 | Plataforma de desarrollo |
| ASP.NET Core Web API | Backend y servicios REST |
| Entity Framework Core | Acceso a datos |
| SQL Server | Persistencia de información |
| LINQ | Consultas y transformación de datos |
| JWT | Autenticación y autorización |
| HTML, CSS y JavaScript | Frontend |
| xUnit | Pruebas automatizadas |
| EF Core InMemory | Pruebas aisladas |
| SQLite | Pruebas relacionales y transaccionales |
| Git y GitHub | Control de versiones |

## Arquitectura

El proyecto utiliza una arquitectura por capas, separando las responsabilidades de presentación, lógica de negocio y acceso a datos.

```text
Frontend (HTML, CSS y JavaScript)
              |
              v
       REST API / JWT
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

Se aplican principios SOLID, inyección de dependencias, DTOs, interfaces y programación asíncrona mediante async/await.

## Flujo de registro de ventas

```mermaid
flowchart TD
    A[Carrito de compras] --> B[POST /ventas]
    B --> C[Iniciar transacción]
    C --> D[Validar productos y existencias]
    D --> E{Datos válidos}
    E -->|No| F[Rollback]
    E -->|Sí| G[Registrar venta]
    G --> H[Descontar existencias]
    H --> I[Guardar detalles]
    I --> J{Operación exitosa}
    J -->|No| F
    J -->|Sí| K[Commit]
    K --> L[Actualizar inventario e historial]
    F --> M[Informar error]
```

El módulo utiliza transacciones para garantizar la atomicidad de las operaciones. Si ocurre un error durante el registro, los cambios realizados dentro de la transacción se revierten.

La actualización condicional de existencias mediante ExecuteUpdateAsync ayuda a evitar que el inventario alcance valores negativos.

## Estructura del proyecto

```text
OMEGA-XIII/
├── DotNetWebApiSample/
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   ├── ProductosController.cs
│   │   └── VentasController.cs
│   ├── DTOs/
│   ├── Data/
│   │   └── AppDbContext.cs
│   ├── Middleware/
│   ├── Models/
│   │   ├── Producto.cs
│   │   ├── Venta.cs
│   │   └── DetalleVenta.cs
│   ├── Services/
│   │   ├── IProductoService.cs
│   │   ├── ProductoService.cs
│   │   ├── IVentaService.cs
│   │   └── VentaService.cs
│   ├── wwwroot/
│   ├── Program.cs
│   └── appsettings.json
├── OmegaXIII.Tests/
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## Endpoints de la API

| Método | Endpoint | Descripción | JWT |
|---|---|---|---|
| POST | /auth/login | Iniciar sesión | No |
| GET | /productos | Consultar productos | Sí |
| GET | /productos/{id} | Consultar un producto | Sí |
| POST | /productos | Registrar un producto | Sí |
| PUT | /productos/{id} | Actualizar un producto | Sí |
| DELETE | /productos/{id} | Eliminar un producto | Sí |
| POST | /ventas | Registrar una venta | Sí |
| GET | /ventas | Consultar historial de ventas | Sí |

### Ejemplo de registro de venta

POST /ventas

```json
{
    "productos": [
        {
            "productoId": 1,
            "cantidad": 2
        },
        {
            "productoId": 2,
            "cantidad": 1
        }
    ]
}
```

La API valida las cantidades y existencias, obtiene los precios desde la base de datos y registra la operación dentro de una transacción.

## Modelo de base de datos

```mermaid
erDiagram
    PRODUCTOS ||--o{ DETALLE_VENTA : contiene
    VENTAS ||--o{ DETALLE_VENTA : incluye

    PRODUCTOS {
        int ProductoId PK
        string Nombre
        string Tipo
        decimal Precio
        int Stock
    }

    VENTAS {
        int VentaId PK
        datetime FechaVenta
    }

    DETALLE_VENTA {
        int DetalleVentaId PK
        int VentaId FK
        int ProductoId FK
        int Cantidad
        decimal PrecioUnitario
    }
```

El importe total de cada venta se calcula a partir de sus detalles, multiplicando las cantidades por los precios unitarios registrados.

## Requisitos

- SDK de .NET 10 o compatible.
- SQL Server.
- Git.
- Visual Studio Code o Visual Studio.

## Configuración de la base de datos

Ejecutar las siguientes instrucciones en SQL Server para una instalación nueva:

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

CREATE TABLE dbo.Ventas (
    VentaId INT IDENTITY(1,1) PRIMARY KEY,
    FechaVenta DATETIME2 NOT NULL
        DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.DetalleVenta (
    DetalleVentaId INT IDENTITY(1,1) PRIMARY KEY,
    VentaId INT NOT NULL,
    ProductoId INT NOT NULL,
    Cantidad INT NOT NULL,
    PrecioUnitario DECIMAL(10,2) NOT NULL,

    CONSTRAINT FK_DetalleVenta_Ventas
        FOREIGN KEY (VentaId)
        REFERENCES dbo.Ventas(VentaId),

    CONSTRAINT FK_DetalleVenta_Productos
        FOREIGN KEY (ProductoId)
        REFERENCES dbo.Productos(ProductoId)
);
```

Ajustar la cadena de conexión en appsettings.json según el entorno local. Si contiene credenciales, utilizar User Secrets o variables de entorno.

## Configuración de autenticación

Desde la carpeta DotNetWebApiSample, configurar las credenciales de desarrollo mediante User Secrets.

```powershell
dotnet user-secrets init

dotnet user-secrets set "Auth:Usuario" "admin"

$password = Read-Host "Contraseña de desarrollo"
dotnet user-secrets set "Auth:Password" "$password"
Remove-Variable password

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
$key = [Convert]::ToBase64String($bytes)
Remove-Variable bytes, rng

dotnet user-secrets set "Jwt:Key" "$key"
Remove-Variable key
```

No incluir credenciales reales ni claves privadas en el repositorio.

La autenticación actual está diseñada para un entorno de desarrollo y demostración.

## Ejecutar la aplicación

Desde la raíz del repositorio:

```powershell
cd DotNetWebApiSample
dotnet restore
dotnet run
```

Abrir en el navegador la dirección indicada en la terminal.

## Pruebas automatizadas

Desde la raíz del repositorio:

```powershell
dotnet test OmegaXIII.Tests/OmegaXIII.Tests.csproj
```

### Resultados de la última ejecución registrada

| Categoría | Pruebas superadas |
|---|---:|
| Modelo de productos | 6 |
| Servicio de productos | 16 |
| Autenticación JWT | 5 |
| Servicio de ventas | 10 |
| Total | 37 |

- Total: 37 pruebas.
- Superadas: 37.
- Fallidas: 0.
- Omitidas: 0.
- Tiempo de ejecución registrado: 4.8 segundos.

### Escenarios de ventas comprobados

- Registro de ventas válidas.
- Descuento correcto de existencias.
- Rechazo de stock insuficiente.
- Rechazo de productos inexistentes.
- Rechazo de cantidades negativas.
- Rechazo de ventas vacías.
- Agrupación de productos duplicados.
- Rollback ante errores durante el registro.
- Consulta del historial.
- Cálculo correcto de importes.

Se utiliza Entity Framework Core InMemory para las pruebas aisladas de productos y autenticación, y SQLite en memoria para las pruebas relacionales del módulo de ventas.

Las bases de datos de pruebas son independientes de la base de datos real.

El porcentaje de pruebas superadas no representa una medición de cobertura de código.

## Mejoras futuras

- Gestión de usuarios y roles persistentes.
- Almacenamiento seguro de contraseñas mediante hashing.
- Pruebas de integración con SQL Server.
- Pruebas de concurrencia en ventas.
- Paginación y filtrado del historial desde el servidor (actualmente los filtros se aplican en el cliente).
- Reportes de ventas por periodo.
- Exportación de información.
- Medición de cobertura de código.
- Automatización CI/CD.
- Pruebas de expiración de tokens.
- Despliegue en la nube.

## Autor

Vicente Gordillo

Proyecto de portafolio orientado al desarrollo backend con C# y .NET, integración de bases de datos relacionales y desarrollo de aplicaciones web.

## Aviso

Proyecto educativo e independiente. Las referencias visuales a Bleach pertenecen a sus respectivos titulares. No existe afiliación oficial con la franquicia.
