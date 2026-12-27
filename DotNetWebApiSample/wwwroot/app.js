let listaProductos = [];
let carrito = [];

// ESTADISTICAS DEL INVENTARIO

function actualizarGraficaInventario(productos) {

    const total = productos.length;

    const disponibles = productos.filter(
        p => p.stock >= 10
    ).length;

    const stockBajo = productos.filter(
        p => p.stock > 0 && p.stock < 10
    ).length;

    const agotados = productos.filter(
        p => p.stock === 0
    ).length;

    document.getElementById("graficaTotal").textContent =
        total;

    document.getElementById("cantidadDisponibles").textContent =
        disponibles;

    document.getElementById("cantidadStockBajo").textContent =
        stockBajo;

    document.getElementById("cantidadAgotados").textContent =
        agotados;

    const grafica = document.getElementById("graficaInventario");

    if (total === 0) {
        grafica.style.background = "var(--borde)";
        return;
    }

    const porcentajeDisponibles = disponibles / total * 100;

    const porcentajeStockBajo =
        (disponibles + stockBajo) / total * 100;

    grafica.style.background = `conic-gradient(
        #4ade80 0% ${porcentajeDisponibles}%,
        #fbbf24 ${porcentajeDisponibles}% ${porcentajeStockBajo}%,
        #ef4444 ${porcentajeStockBajo}% 100%
    )`;
}

// INDICADORES DEL MODULO DE INVENTARIO

function actualizarIndicadoresInventario(productos) {

    const valor = productos.reduce(
        (total, p) => total + p.precio * p.stock, 0
    );

    const unidades = productos.reduce(
        (total, p) => total + p.stock, 0
    );

    const bajos = productos.filter(
        p => p.stock > 0 && p.stock < 10
    ).length;

    const agotados = productos.filter(
        p => p.stock === 0
    ).length;

    document.getElementById("inventarioValor").textContent =
        formatoMoneda.format(valor);

    document.getElementById("inventarioUnidades").textContent =
        unidades;

    document.getElementById("inventarioBajo").textContent =
        bajos;

    document.getElementById("inventarioAgotados").textContent =
        agotados;
}


async function cargarProductos() {
    const respuesta = await fetchAutenticado("/productos");

    if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status}`);
    }

    const version = versionSesion;
    const productos = await respuesta.json();

    if (version !== versionSesion) return;

    listaProductos = productos;

sincronizarCarrito();
    actualizarFiltroTipos();

    const totalProductos = productos.length;

    const totalStock = productos.reduce(
        (total, producto) => total + producto.stock, 0
    );

    const stockBajo = productos.filter(
        producto => producto.stock < 10
    ).length;

    document.getElementById("totalProductos").textContent = totalProductos;
    document.getElementById("totalStock").textContent = totalStock;
   document.getElementById("stockBajo").textContent = stockBajo;

    actualizarGraficaInventario(productos);

    actualizarIndicadoresInventario(productos);

    aplicarFiltros();
    mostrarCarrito();
}


function mostrarProductos(productos) {

    const tabla = document.getElementById("tablaProductos");

    tabla.innerHTML = "";

    if (productos.length === 0) {

    const fila = document.createElement("tr");
    const celda = document.createElement("td");

    celda.colSpan = 7;
    celda.className = "catalogo-vacio";

    celda.textContent = "No se encontraron productos.";

    fila.appendChild(celda);
    tabla.appendChild(fila);

    return;
}

productos.forEach(producto => {

    const fila = document.createElement("tr");

    const valores = [
        producto.id,
        producto.nombre,
        producto.tipo,
        `$${producto.precio.toFixed(2)}`,
        producto.stock,
        
    ];

     valores.forEach((valor, indice) => {

    const celda = document.createElement("td");

    if (indice === 4 && vistaActual === "inventario") {

        const cantidad = document.createElement("strong");
        cantidad.textContent = `${producto.stock} uds.`;

        const barra = document.createElement("div");
        barra.className = "stock-barra";

        const progreso = document.createElement("div");
        progreso.className = "stock-progreso";

        const porcentaje = Math.min(
            producto.stock / 30 * 100, 100
        );

        progreso.style.width = `${porcentaje}%`;

        if (producto.stock === 0) {
            barra.classList.add("barra-agotada");
        } else if (producto.stock < 10) {
            progreso.classList.add("barra-baja");
        } else {
            progreso.classList.add("barra-disponible");
        }

        barra.appendChild(progreso);

        celda.append(cantidad, barra);

    } else {

        celda.textContent = valor;
    }

    fila.appendChild(celda);
    });
    
    const celdaEstado = document.createElement("td");
const estado = document.createElement("span");

if (producto.stock === 0) {
    estado.textContent = "Agotado";
    estado.className = "estado-agotado";
}
else if (producto.stock < 10) {
    estado.textContent = "Stock bajo";
    estado.className = "estado-bajo";
}
else {
    estado.textContent = "Disponible";
    estado.className = "estado-disponible";
}

celdaEstado.appendChild(estado);
fila.appendChild(celdaEstado);

    const celdaAcciones = document.createElement("td");

const btnEliminar = document.createElement("button");

btnEliminar.textContent = "Eliminar";

btnEliminar.className = "btn-eliminar";

btnEliminar.addEventListener("click", () => {
    eliminarProducto(producto.id);
});

const btnEditar = document.createElement("button");

btnEditar.textContent = "Editar";

btnEditar.className = "btn-editar";

btnEditar.addEventListener("click", () => {
    editarProducto(producto);
});

const btnAgregar = document.createElement("button");

btnAgregar.textContent = "Agregar";
btnAgregar.className = "btn-agregar";
btnAgregar.disabled = producto.stock <= 0;

btnAgregar.addEventListener("click", () => {
    agregarAlCarrito(producto);
});

celdaAcciones.className = "acciones-producto";

if (vistaActual === "ventas") {

    celdaAcciones.appendChild(btnAgregar);

} else if (vistaActual === "productos") {

    celdaAcciones.appendChild(btnEditar);
    celdaAcciones.appendChild(btnEliminar);

} else if (vistaActual === "inventario") {

    celdaAcciones.appendChild(btnEditar);
}

fila.appendChild(celdaAcciones);

    tabla.appendChild(fila);
});
}
const modal = document.getElementById("modalProducto");

let productoEditandoId = null;

const btnNuevo = document.getElementById("btnNuevoProducto");

const btnCancelar = document.getElementById("btnCancelar");

btnNuevo.addEventListener("click", () => {

    productoEditandoId = null;

    formProducto.reset();

    modal.querySelector("h2").textContent = "Registrar producto";

    document.getElementById("btnGuardar").textContent = "Guardar producto";

    modal.showModal();
});

btnCancelar.addEventListener("click", () => {
    modal.close();
});

const formProducto = document.getElementById("formProducto");

formProducto.addEventListener("submit", async (event) => {

    event.preventDefault();

    const nuevoProducto = {
        nombre: document.getElementById("nombre").value,
        tipo: document.getElementById("tipo").value,
        precio: Number(document.getElementById("precio").value),
        stock: Number(document.getElementById("stock").value)
    };

   try {
    const esEdicion = productoEditandoId !== null;

    const url = esEdicion
        ? `/productos/${productoEditandoId}`
        : "/productos";

    const metodo = esEdicion ? "PUT" : "POST";

    const respuesta = await fetchAutenticado(url, {
        method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(nuevoProducto)
        });

        if (!respuesta.ok) {
            alert("No se pudo guardar el producto");
            return;
        }

        formProducto.reset();
        modal.close();

        await cargarProductos();

    } catch (error) {
        if (tokenSesion) alert("Error de conexión con el servidor");
        console.error(error);
    }
});

async function eliminarProducto(id) {

    const confirmar = confirm(
        "¿Deseas eliminar este producto?"
    );

    if (!confirmar) return;

    const version = versionSesion;

    try {

        const respuesta = await fetchAutenticado(
            `/productos/${id}`, {
                method: "DELETE"
            }
        );

        if (version !== versionSesion) return;

        if (!respuesta.ok) {

            const error = await respuesta.json()
                .catch(() => ({}));

            if (version !== versionSesion) return;

            alert(
                error.mensaje ||
                "No se pudo eliminar el producto."
            );

            return;
        }

        await cargarProductos();

    } catch (error) {

        console.error(error);

        if (version === versionSesion && tokenSesion) {

            alert("Ocurrió un error durante la operación.");
        }
    }
}

function editarProducto(producto) {

    productoEditandoId = producto.id;

    document.getElementById("nombre").value = producto.nombre;
    document.getElementById("tipo").value = producto.tipo;
    document.getElementById("precio").value = producto.precio;
    document.getElementById("stock").value = producto.stock;

    modal.querySelector("h2").textContent = "Editar producto";

    document.getElementById("btnGuardar").textContent = "Guardar cambios";

    modal.showModal();
}
const buscador = document.getElementById("buscarProducto");

const filtroTipo = document.getElementById("filtroTipo");

const filtroDisponibilidad =
    document.getElementById("filtroDisponibilidad");

filtroDisponibilidad.addEventListener("change", aplicarFiltros);

function actualizarFiltroTipos() {

    const seleccionActual = filtroTipo.value;

    const tipos = [...new Set(
        listaProductos.map(producto => producto.tipo)
    )].sort((a, b) => a.localeCompare(b, "es"));

    filtroTipo.replaceChildren(
        new Option("Todos los tipos", "")
    );

    tipos.forEach(tipo => {
        filtroTipo.add(new Option(tipo, tipo));
    });

    filtroTipo.value = tipos.includes(seleccionActual)
        ? seleccionActual
        : "";
}

function aplicarFiltros() {

    const texto = buscador.value.toLowerCase().trim();

    const tipoSeleccionado = filtroTipo.value;

    const productosBase = listaProductos.filter(producto => {

    if (vistaActual !== "inventario") {
        return true;
    }

    switch (filtroDisponibilidad.value) {

        case "disponibles":
            return producto.stock >= 10;

        case "bajo":
            return producto.stock > 0 && producto.stock < 10;

        case "agotados":
            return producto.stock === 0;

        default:
            return true;
    }
});


    const productosFiltrados = productosBase.filter(producto =>

        (!tipoSeleccionado ||
            producto.tipo === tipoSeleccionado) &&

        (producto.nombre.toLowerCase().includes(texto) ||
         producto.tipo.toLowerCase().includes(texto))
    );

    mostrarProductos(productosFiltrados);

    document.getElementById("contadorProductos").textContent =
        `Mostrando ${productosFiltrados.length} de ${productosBase.length} productos`;
}

buscador.addEventListener("input", aplicarFiltros);

filtroTipo.addEventListener("change", aplicarFiltros);

document.getElementById("btnLimpiarFiltros")
    .addEventListener("click", () => {

        buscador.value = "";
        filtroTipo.value = "";

        filtroDisponibilidad.value = "todos";

        aplicarFiltros();
    });

// NAVEGACION DINAMICA ENTRE VISTAS

let vistaActual = "dashboard";

const vistas = {
    dashboard: {
        titulo: "Dashboard",
        descripcion: "Resumen general del inventario",
        secciones: ["seccionDashboard"],
        menu: "menuDashboard"
    },
    productos: {
        titulo: "Productos",
        descripcion: "Administración del catálogo de productos",
        secciones: ["seccionProductos"],
        menu: "menuProductos"
    },
    inventario: {
    titulo: "Inventario",
    descripcion: "Control y supervisión de existencias",
    secciones: ["seccionInventario", "seccionProductos"],
    menu: "menuInventario"
},
    ventas: {
    titulo: "Punto de venta",
    descripcion: "Selecciona productos y registra nuevas ventas",
    secciones: ["seccionVentas"],
    menu: "menuVentas"
},
    historial: {
        titulo: "Historial de ventas",
        descripcion: "Consulta las ventas e ingresos registrados",
        secciones: ["seccionHistorial"],
        menu: "menuHistorial"
    }
};

function cambiarVista(nombreVista) {

    const vista = vistas[nombreVista];

    if (!vista) return;

    vistaActual = nombreVista;

    const secciones = [
    "seccionDashboard",
    "seccionInventario",
    "seccionProductos",
    "seccionVentas",
    "seccionHistorial"
];

    secciones.forEach(id => {
        document.getElementById(id).hidden =
            !vista.secciones.includes(id);
    });

    document.getElementById("tituloVista").textContent =
        vista.titulo;

    document.getElementById("descripcionVista").textContent =
        vista.descripcion;

    Object.values(vistas).forEach(configuracion => {

        const opcion = document.getElementById(
            configuracion.menu
        );

        opcion.classList.remove("menu-activo");
        opcion.removeAttribute("aria-current");
    });

    const opcionActiva = document.getElementById(vista.menu);

    opcionActiva.classList.add("menu-activo");
    opcionActiva.setAttribute("aria-current", "page");

    buscador.value = "";
filtroTipo.value = "";

btnNuevo.hidden = nombreVista !== "productos";

filtroDisponibilidad.value = "todos";

    aplicarFiltros();

    if (nombreVista === "ventas") {
    buscarVenta.value = "";
    mostrarCarrito();
}

    establecerMenuMovil(false);

window.scrollTo(0, 0);
}

document.getElementById("menuDashboard")
    .addEventListener("click", () => {
        cambiarVista("dashboard");
    });

document.getElementById("menuProductos")
    .addEventListener("click", () => {
        cambiarVista("productos");
    });

document.getElementById("menuRegistrar")
    .addEventListener("click", () => {
        cambiarVista("productos");
        btnNuevo.click();
    });

document.getElementById("menuInventario")
    .addEventListener("click", () => {
        cambiarVista("inventario");
    });

document.getElementById("menuVentas")
    .addEventListener("click", () => {
        cambiarVista("ventas");
    });

document.getElementById("menuHistorial")
    .addEventListener("click", () => {
        cambiarVista("historial");
        cargarHistorial();
    });
// AUTENTICACIÓN JWT: token únicamente en memoria.
let tokenSesion = null;
let versionSesion = 0;
const pantallaLogin = document.getElementById("pantallaLogin");
const formLogin = document.getElementById("formLogin");
const mensajeLogin = document.getElementById("mensajeLogin");
const btnLogin = document.getElementById("btnLogin");
const sidebar = document.querySelector(".sidebar");
const contenido = document.querySelector(".main-content");

function cerrarSesion(mensaje = "") {
    versionSesion++;
    tokenSesion = null;
    listaProductos = [];
    filtroDisponibilidad.value = "todos";
    productoEditandoId = null;

    buscarVenta.value = "";

    ventaEnProceso = false;

carrito = [];

mostrarCarrito();
    document.getElementById("mensajeVenta").textContent = "";
    solicitudHistorial++;

listaVentas = [];

limpiarFiltrosHistorial();

actualizarDashboardVentas([]);

document.getElementById("mensajeHistorial").textContent = "";
document.getElementById("btnActualizarHistorial").disabled = false;

    buscador.value = "";
actualizarFiltroTipos();
filtroTipo.value = "";

document.getElementById("contadorProductos").textContent =
    "Mostrando 0 de 0 productos";

formProducto.reset();

    if (modal.open) modal.close();

    mostrarProductos([]);

    for (const id of ["totalProductos", "totalStock", "stockBajo"]) {
        document.getElementById(id).textContent = "0";
    }

    actualizarGraficaInventario([]);

    actualizarIndicadoresInventario([]);

    establecerMenuMovil(false);

sidebar.hidden = true;
    contenido.hidden = true;
    pantallaLogin.hidden = false;

    formLogin.reset();
    mensajeLogin.textContent = mensaje;

    document.getElementById("usuarioLogin").focus();
}

async function fetchAutenticado(url, opciones = {}) {
    if (!tokenSesion) throw new Error("Sin sesión");
    const version = versionSesion;
    const headers = new Headers(opciones.headers);
    headers.set("Authorization", `Bearer ${tokenSesion}`);
    const respuesta = await fetch(url, { ...opciones, headers });
    if (version !== versionSesion) throw new Error("Sesión modificada");
    if (respuesta.status === 401) {
        cerrarSesion("Sesión inválida o expirada. Inicia sesión nuevamente.");
        throw new Error("Sesión expirada");
    }
    return respuesta;
}

formLogin.addEventListener("submit", async event => {
    event.preventDefault();
    if (btnLogin.disabled) return;
    btnLogin.disabled = true;
    mensajeLogin.textContent = "Validando credenciales...";
    const campoPassword = document.getElementById("passwordLogin");
    try {
        const respuesta = await fetch("/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usuario: document.getElementById("usuarioLogin").value,
                password: campoPassword.value
            })
        });
        if (respuesta.status === 401) {
            mensajeLogin.textContent = "Credenciales incorrectas.";
            return;
        }
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        const datos = await respuesta.json();
        if (typeof datos.token !== "string" || !datos.token) throw new Error("Token ausente");
       tokenSesion = datos.token;
versionSesion++;

const versionLogin = versionSesion;

await cargarProductos();
await cargarHistorial();

if (!tokenSesion || versionLogin !== versionSesion) return;

pantallaLogin.hidden = true;
sidebar.hidden = false;
contenido.hidden = false;

cambiarVista("dashboard");
        formLogin.reset();
        mensajeLogin.textContent = "";
    } catch (error) {
        cerrarSesion(mensajeLogin.textContent.includes("expirada") ? mensajeLogin.textContent : "No se pudo iniciar sesión o cargar el inventario.");
        console.error(error);
    } finally {
        campoPassword.value = "";
        btnLogin.disabled = false;
    }
});

document.getElementById("btnLogout").addEventListener("click", () => cerrarSesion("Sesión cerrada."));

// MODULO DE VENTAS

const buscarVenta = document.getElementById("buscarVenta");

function mostrarCatalogoVenta() {

    const contenedor = document.getElementById("catalogoVenta");

    contenedor.replaceChildren();

    const texto = buscarVenta.value.toLowerCase().trim();

    const productos = listaProductos.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.tipo.toLowerCase().includes(texto)
    );

    document.getElementById("contadorVenta").textContent =
        `${productos.length} productos encontrados`;

    if (productos.length === 0) {

        const mensaje = document.createElement("p");
        mensaje.className = "pos-vacio";
        mensaje.textContent = "No se encontraron productos.";

        contenedor.appendChild(mensaje);
        return;
    }

    productos.forEach(producto => {

        const seleccionado = carrito.find(
            p => p.productoId === producto.id
        );

        const disponible = Math.max(
            0, producto.stock - (seleccionado?.cantidad || 0)
        );

        const tarjeta = document.createElement("article");
        tarjeta.className = "pos-producto";

        const tipo = document.createElement("span");
        tipo.className = "pos-tipo";
        tipo.textContent = producto.tipo;

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const precio = document.createElement("strong");
        precio.className = "pos-precio";
        precio.textContent = formatoMoneda.format(producto.precio);

        const stock = document.createElement("span");

        stock.className = disponible === 0
            ? "estado-agotado"
            : disponible < 10
                ? "estado-bajo"
                : "estado-disponible";

        stock.textContent = `${disponible} disponibles`;

        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "btn-agregar";

        boton.textContent = disponible > 0
            ? "+ Agregar"
            : "Sin unidades disponibles";

        boton.disabled = disponible === 0 || ventaEnProceso;

        boton.addEventListener("click", () => {
            agregarAlCarrito(producto);
        });

        tarjeta.append(tipo, nombre, precio, stock, boton);

        contenedor.appendChild(tarjeta);
    });
}

buscarVenta.addEventListener("input", mostrarCatalogoVenta);


function agregarAlCarrito(producto) {
    if (ventaEnProceso) return;

    const existente = carrito.find(
        p => p.productoId === producto.id
    );

    if (existente) {

        if (existente.cantidad >= producto.stock) {
            alert("Stock insuficiente");
            return;
        }

        existente.cantidad++;

    } else {

        if (producto.stock <= 0) {
            alert("Producto agotado");
            return;
        }

        carrito.push({
            productoId: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }

    mostrarCarrito();
}

function sincronizarCarrito() {

    let huboCambios = false;

    carrito = carrito.filter(item => {

        const producto = listaProductos.find(
            p => p.id === item.productoId
        );

        if (!producto || producto.stock <= 0) {

            huboCambios = true;

            return false;
        }

        if (
            item.precio !== producto.precio ||
            item.nombre !== producto.nombre
        ) {
            item.precio = producto.precio;
            item.nombre = producto.nombre;

            huboCambios = true;
        }

        if (item.cantidad > producto.stock) {

            item.cantidad = producto.stock;

            huboCambios = true;
        }

        return true;
    });

    if (huboCambios) {

        document.getElementById("mensajeVenta").textContent =
            "El carrito se actualizó debido a cambios en el inventario.";
    }
}


function mostrarCarrito() {

    const contenedor = document.getElementById("tablaCarrito");

    contenedor.replaceChildren();

    let total = 0;
    let unidades = 0;

    if (carrito.length === 0) {

        const mensaje = document.createElement("p");

        mensaje.className = "pos-vacio";
        mensaje.textContent = "Tu carrito está vacío.";

        contenedor.appendChild(mensaje);
    }

    carrito.forEach(producto => {

        const subtotal = producto.precio * producto.cantidad;

        total += subtotal;
        unidades += producto.cantidad;

        const elemento = document.createElement("article");
        elemento.className = "pos-item";

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const precio = document.createElement("p");
        precio.className = "pos-precio-unitario";

        precio.textContent =
            `${formatoMoneda.format(producto.precio)} por unidad`;

        const controles = document.createElement("div");
        controles.className = "pos-controles";

        const btnMenos = document.createElement("button");
        btnMenos.textContent = "−";
        btnMenos.className = "btn-cantidad";
        btnMenos.disabled = ventaEnProceso;

        btnMenos.addEventListener("click", () => {
            cambiarCantidad(producto.productoId, -1);
        });

        const cantidad = document.createElement("strong");
        cantidad.textContent = producto.cantidad;

        const btnMas = document.createElement("button");
        btnMas.textContent = "+";
        btnMas.className = "btn-cantidad";

        const inventario = listaProductos.find(
            p => p.id === producto.productoId
        );

        btnMas.disabled = ventaEnProceso ||
            !inventario ||
            producto.cantidad >= inventario.stock;

        btnMas.addEventListener("click", () => {
            cambiarCantidad(producto.productoId, 1);
        });

        const btnQuitar = document.createElement("button");

        btnQuitar.textContent = "Quitar";
        btnQuitar.className = "btn-eliminar";
        btnQuitar.disabled = ventaEnProceso;

        btnQuitar.addEventListener("click", () => {
            quitarDelCarrito(producto.productoId);
        });

        controles.append(
            btnMenos, cantidad, btnMas, btnQuitar
        );

        const importe = document.createElement("strong");
        importe.className = "pos-subtotal";
        importe.textContent = formatoMoneda.format(subtotal);

        elemento.append(nombre, precio, controles, importe);

        contenedor.appendChild(elemento);
    });

    document.getElementById("cantidadCarrito").textContent =
        `${unidades} unidades`;

    document.getElementById("totalVenta").textContent =
        total.toFixed(2);

    document.getElementById("btnConfirmarVenta").disabled =
        carrito.length === 0 || ventaEnProceso;

    document.getElementById("btnVaciarCarrito").disabled =
        carrito.length === 0 || ventaEnProceso;

    mostrarCatalogoVenta();
}

function quitarDelCarrito(productoId) {
    if (ventaEnProceso) return;
    carrito = carrito.filter(
        p => p.productoId !== productoId
    );

    mostrarCarrito();
}

function cambiarCantidad(productoId, cambio) {
    if (ventaEnProceso) return;
    const producto = carrito.find(
        p => p.productoId === productoId
    );

    const productoInventario = listaProductos.find(
        p => p.id === productoId
    );

    if (!producto || !productoInventario) {
        return;
    }

    const nuevaCantidad = producto.cantidad + cambio;

    if (nuevaCantidad <= 0) {
        quitarDelCarrito(productoId);
        return;
    }

    if (nuevaCantidad > productoInventario.stock) {
        alert("Stock insuficiente");
        return;
    }

    producto.cantidad = nuevaCantidad;

    mostrarCarrito();
}

document.getElementById("btnVaciarCarrito")
    .addEventListener("click", () => {

        if (ventaEnProceso) return;

        carrito = [];

        mostrarCarrito();
    });


    // REGISTRAR VENTA

let ventaEnProceso = false;

document.getElementById("btnConfirmarVenta")
    .addEventListener("click", async () => {

        if (carrito.length === 0 || ventaEnProceso) return;

        const confirmar = confirm("¿Deseas confirmar esta venta?");

        if (!confirmar) return;

        const btnConfirmar = document.getElementById("btnConfirmarVenta");
        const mensajeVenta = document.getElementById("mensajeVenta");
        const version = versionSesion;

        const nuevaVenta = {
            productos: carrito.map(producto => ({
                productoId: producto.productoId,
                cantidad: producto.cantidad
            }))
        };

        ventaEnProceso = true;
        mostrarCarrito();
        mensajeVenta.textContent = "Procesando venta...";

        try {
            const respuesta = await fetchAutenticado("/ventas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(nuevaVenta)
            });

            if (version !== versionSesion) return;

            if (!respuesta.ok) {
                const error = await respuesta.json().catch(() => ({}));

                if (version !== versionSesion) return;

                mensajeVenta.textContent =
                    error.mensaje || "No se pudo registrar la venta.";

                return;
            }

            carrito = [];
            mostrarCarrito();

            mensajeVenta.textContent = "Venta registrada correctamente.";

            try {
                await cargarProductos();
                    await cargarHistorial();

            } catch (error) {
                if (version === versionSesion) {
                    mensajeVenta.textContent =
                        "Venta registrada, pero no se pudo actualizar el inventario.";
                }

                console.error(error);
            }

        } catch (error) {
            if (version === versionSesion) {
                mensajeVenta.textContent =
                    "No se pudo confirmar el resultado. Verifica la venta antes de reintentar.";
            }

            console.error(error);

        } finally {

    if (version === versionSesion) {

        ventaEnProceso = false;

        mostrarCarrito();
    }
}
    });

    // =========================================
// HISTORIAL DE VENTAS
// =========================================

const formatoMoneda = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN"
});

let solicitudHistorial = 0;
let listaVentas = [];

async function cargarHistorial() {

    const version = versionSesion;
    const solicitud = ++solicitudHistorial;

    const mensaje = document.getElementById("mensajeHistorial");
    const boton = document.getElementById("btnActualizarHistorial");

    boton.disabled = true;
    mensaje.textContent = "Cargando historial...";

    try {

        const respuesta = await fetchAutenticado("/ventas");

        if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
        }

        const ventas = await respuesta.json();

        if (version !== versionSesion ||
            solicitud !== solicitudHistorial) return;

        listaVentas = ventas;

actualizarDashboardVentas(listaVentas);

aplicarFiltrosHistorial();

        mensaje.textContent = ventas.length === 0
            ? "No hay ventas registradas."
            : "";

    } catch (error) {

        if (version === versionSesion &&
            solicitud === solicitudHistorial) {
            mensaje.textContent = "No se pudo cargar el historial.";
        }

        console.error(error);

    } finally {

        if (solicitud === solicitudHistorial) {
            boton.disabled = false;
        }
    }
}

// RANKING DE PRODUCTOS MAS VENDIDOS

function actualizarRankingProductos(ventas) {

    const contenedor = document.getElementById("rankingProductos");

    contenedor.innerHTML = "";

    const acumulados = new Map();

    ventas.forEach(venta => {

        venta.productos.forEach(producto => {

            const existente = acumulados.get(producto.productoId);

            if (existente) {

                existente.cantidad += producto.cantidad;

            } else {

                acumulados.set(producto.productoId, {
                    nombre: producto.nombre,
                    cantidad: producto.cantidad
                });
            }
        });
    });

    const ranking = Array.from(acumulados.values())
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 5);

    if (ranking.length === 0) {

        const mensaje = document.createElement("p");

        mensaje.textContent = "Sin ventas registradas.";

        contenedor.appendChild(mensaje);

        return;
    }

    const cantidadMaxima = ranking[0].cantidad;

    ranking.forEach((producto, indice) => {

        const elemento = document.createElement("div");

        const encabezado = document.createElement("div");
        encabezado.className = "ranking-encabezado";

        const nombre = document.createElement("span");

        nombre.textContent = `${indice + 1}. ${producto.nombre}`;

        const cantidad = document.createElement("strong");

        cantidad.textContent = `${producto.cantidad} uds.`;

        encabezado.append(nombre, cantidad);

        const barra = document.createElement("div");
        barra.className = "ranking-barra";

        const progreso = document.createElement("div");
        progreso.className = "ranking-progreso";

        const porcentaje =
            producto.cantidad / cantidadMaxima * 100;

        progreso.style.width = `${porcentaje}%`;

        barra.appendChild(progreso);

        elemento.append(encabezado, barra);

        contenedor.appendChild(elemento);
    });
}

function actualizarDashboardVentas(ventas) {

    const ingresos = ventas.reduce(
        (total, venta) => total + venta.total, 0
    );

    const unidades = ventas.reduce(
        (total, venta) => total + venta.productos.reduce(
            (cantidad, producto) =>
                cantidad + producto.cantidad, 0
        ), 0
    );

    document.getElementById("dashboardVentas").textContent =
        ventas.length;

    document.getElementById("dashboardIngresos").textContent =
        formatoMoneda.format(ingresos);

    document.getElementById("dashboardUnidades").textContent =
        unidades;

    actualizarRankingProductos(ventas);
}

function mostrarHistorial(ventas) {

    const lista = document.getElementById("listaHistorial");

    lista.innerHTML = "";

    const ingresos = ventas.reduce(
        (total, venta) => total + venta.total, 0
    );

    const unidades = ventas.reduce(
        (total, venta) => total + venta.productos.reduce(
            (cantidad, producto) => cantidad + producto.cantidad, 0
        ), 0
    );

    document.getElementById("cantidadVentas").textContent =
        ventas.length;

    document.getElementById("ingresosVentas").textContent =
        formatoMoneda.format(ingresos);

    document.getElementById("unidadesVendidas").textContent =
    unidades;

ventas.forEach(venta => {

        const detalle = document.createElement("details");
        detalle.className = "venta-historial";

        const resumen = document.createElement("summary");

        const titulo = document.createElement("strong");
        titulo.textContent = `Venta #${venta.ventaId}`;

        const total = document.createElement("span");
        total.className = "venta-total";
        total.textContent = formatoMoneda.format(venta.total);

        const fecha = document.createElement("span");
        fecha.className = "venta-fecha";
        fecha.textContent = new Date(
            venta.fechaVenta
        ).toLocaleString("es-MX");

        resumen.append(titulo, total, fecha);

        const contenedor = document.createElement("div");
        contenedor.className = "venta-detalles";

        const tabla = document.createElement("table");

        const encabezado = tabla.createTHead();
        const filaEncabezado = encabezado.insertRow();

        const columnas = [
            "Producto",
            "Cantidad",
            "Precio unitario",
            "Subtotal"
        ];

        columnas.forEach(columna => {
            const th = document.createElement("th");
            th.textContent = columna;
            filaEncabezado.appendChild(th);
        });

        const cuerpo = tabla.createTBody();

        venta.productos.forEach(producto => {

            const fila = cuerpo.insertRow();

            const valores = [
                producto.nombre,
                producto.cantidad,
                formatoMoneda.format(producto.precioUnitario),
                formatoMoneda.format(producto.subtotal)
            ];

            valores.forEach(valor => {
                const celda = fila.insertCell();
                celda.textContent = valor;
            });
        });

        contenedor.appendChild(tabla);

        detalle.append(resumen, contenedor);

        lista.appendChild(detalle);
    });
}

document.getElementById("btnActualizarHistorial")
    .addEventListener("click", cargarHistorial);

    // =========================================
// FILTROS DEL HISTORIAL DE VENTAS
// =========================================

const fechaInicio = document.getElementById("fechaInicio");
const fechaFin = document.getElementById("fechaFin");
const buscarHistorial = document.getElementById("buscarHistorial");
const ordenHistorial = document.getElementById("ordenHistorial");

function obtenerFechaLocal(valor) {

    const fecha = new Date(valor);

    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

function aplicarFiltrosHistorial() {

    const inicio = fechaInicio.value;
    const fin = fechaFin.value;

    const texto = buscarHistorial.value
        .toLowerCase()
        .trim()
        .replace(/^#/, "");

    const contador = document.getElementById(
        "contadorHistorial"
    );

    if (inicio && fin && inicio > fin) {

        mostrarHistorial([]);

        contador.textContent =
            "La fecha inicial no puede ser posterior a la final.";

        return;
    }

    const ventasFiltradas = listaVentas.filter(venta => {

        const fecha = obtenerFechaLocal(venta.fechaVenta);

        const coincideInicio = !inicio || fecha >= inicio;

        const coincideFin = !fin || fecha <= fin;

        const coincideBusqueda =
            !texto ||
            String(venta.ventaId).includes(texto) ||
            venta.productos.some(producto =>
                producto.nombre.toLowerCase().includes(texto)
            );

        return coincideInicio &&
            coincideFin &&
            coincideBusqueda;
    });

    switch (ordenHistorial.value) {

        case "antiguas":

            ventasFiltradas.sort((a, b) =>
                new Date(a.fechaVenta) - new Date(b.fechaVenta)
            );

            break;

        case "mayor":

            ventasFiltradas.sort((a, b) => b.total - a.total);

            break;

        case "menor":

            ventasFiltradas.sort((a, b) => a.total - b.total);

            break;

        default:

            ventasFiltradas.sort((a, b) =>
                new Date(b.fechaVenta) - new Date(a.fechaVenta)
            );
    }

    mostrarHistorial(ventasFiltradas);

    contador.textContent =
        `Mostrando ${ventasFiltradas.length} de ${listaVentas.length} ventas`;

    if (ventasFiltradas.length === 0) {

        const mensaje = document.createElement("p");

        mensaje.className = "historial-vacio";
        mensaje.textContent =
            "No se encontraron ventas con los filtros seleccionados.";

        document.getElementById("listaHistorial")
            .appendChild(mensaje);
    }
}

function limpiarFiltrosHistorial() {

    fechaInicio.value = "";
    fechaFin.value = "";
    buscarHistorial.value = "";
    ordenHistorial.value = "recientes";

    aplicarFiltrosHistorial();
}

fechaInicio.addEventListener(
    "change", aplicarFiltrosHistorial
);

fechaFin.addEventListener(
    "change", aplicarFiltrosHistorial
);

buscarHistorial.addEventListener(
    "input", aplicarFiltrosHistorial
);

ordenHistorial.addEventListener(
    "change", aplicarFiltrosHistorial
);

document.getElementById("btnLimpiarHistorial")
    .addEventListener("click", limpiarFiltrosHistorial);

    // =========================================
// MENU RESPONSIVE
// =========================================

const btnMenuMovil =
    document.getElementById("btnMenuMovil");

const iconoMenuMovil =
    document.getElementById("iconoMenuMovil");

function establecerMenuMovil(abierto) {

    sidebar.classList.toggle(
        "menu-movil-abierto", abierto
    );

    btnMenuMovil.setAttribute(
        "aria-expanded", String(abierto)
    );

    iconoMenuMovil.textContent =
        abierto ? "✕" : "☰";
}

btnMenuMovil.addEventListener("click", () => {

    const abierto = sidebar.classList.contains(
        "menu-movil-abierto"
    );

    establecerMenuMovil(!abierto);
});

const pantallaMovil = window.matchMedia(
    "(max-width: 768px)"
);

pantallaMovil.addEventListener("change", () => {

    establecerMenuMovil(false);
});

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        pantallaMovil.matches &&
        sidebar.classList.contains("menu-movil-abierto")
    ) {
        establecerMenuMovil(false);
        btnMenuMovil.focus();
    }
});
