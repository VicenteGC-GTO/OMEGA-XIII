let listaProductos = [];
let soloStockBajo = false;
let carrito = [];

async function cargarProductos() {
    const respuesta = await fetchAutenticado("/productos");

    if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status}`);
    }

    const version = versionSesion;
    const productos = await respuesta.json();

    if (version !== versionSesion) return;

    listaProductos = productos;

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

    aplicarFiltros();
}


function mostrarProductos(productos) {

    const tabla = document.getElementById("tablaProductos");

tabla.innerHTML = "";

productos.forEach(producto => {

    const fila = document.createElement("tr");

    const valores = [
        producto.id,
        producto.nombre,
        producto.tipo,
        `$${producto.precio.toFixed(2)}`,
        producto.stock,
        
    ];

    valores.forEach(valor => {
        const celda = document.createElement("td");
        celda.textContent = valor;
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

celdaAcciones.appendChild(btnAgregar);

celdaAcciones.appendChild(btnEditar);

celdaAcciones.appendChild(btnEliminar);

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

    const confirmar = confirm("¿Deseas eliminar este producto?");

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await fetchAutenticado(`/productos/${id}`, {
            method: "DELETE"
        });

        if (!respuesta.ok) {
            alert("No se pudo eliminar el producto");
            return;
        }

        await cargarProductos();

    } catch (error) {
        console.error(error);
        if (tokenSesion) alert("Ocurrió un error durante la operación");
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

function aplicarFiltros() {
    const texto = buscador.value.toLowerCase().trim();
    mostrarProductos(listaProductos.filter(producto =>
        (!soloStockBajo || producto.stock < 10) &&
        (producto.nombre.toLowerCase().includes(texto) ||
         producto.tipo.toLowerCase().includes(texto))
    ));
}
buscador.addEventListener("input", aplicarFiltros);

// NAVEGACION DEL MENU

document.getElementById("menuDashboard")
    .addEventListener("click", () => {

        buscador.value = "";
        soloStockBajo = false;
        aplicarFiltros();

        document.querySelector(".header")
            .scrollIntoView({ behavior: "smooth" });
    });

document.getElementById("menuProductos")
    .addEventListener("click", () => {

        buscador.value = "";
        soloStockBajo = false;
        aplicarFiltros();

        document.querySelector(".products-section")
            .scrollIntoView({ behavior: "smooth" });
    });

document.getElementById("menuRegistrar")
    .addEventListener("click", () => {

        btnNuevo.click();
    });

document.getElementById("menuInventario")
    .addEventListener("click", () => {

        buscador.value = "";

        soloStockBajo = true;
        aplicarFiltros();

        document.querySelector(".products-section")
            .scrollIntoView({ behavior: "smooth" });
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
    soloStockBajo = false;
    productoEditandoId = null;

    carrito = [];
    mostrarCarrito();
    document.getElementById("mensajeVenta").textContent = "";
    solicitudHistorial++;
mostrarHistorial([]);

document.getElementById("mensajeHistorial").textContent = "";
document.getElementById("btnActualizarHistorial").disabled = false;

    buscador.value = "";
    formProducto.reset();

    if (modal.open) modal.close();

    mostrarProductos([]);

    for (const id of ["totalProductos", "totalStock", "stockBajo"]) {
        document.getElementById(id).textContent = "0";
    }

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

function agregarAlCarrito(producto) {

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

function mostrarCarrito() {

    const tabla = document.getElementById("tablaCarrito");

    tabla.innerHTML = "";

    let total = 0;

    carrito.forEach(producto => {

        const fila = document.createElement("tr");

        const subtotal = producto.precio * producto.cantidad;

        total += subtotal;

        const valores = [
            producto.nombre,
            `$${producto.precio.toFixed(2)}`,
            producto.cantidad,
            `$${subtotal.toFixed(2)}`
        ];

        valores.forEach(valor => {

            const celda = document.createElement("td");

            celda.textContent = valor;

            fila.appendChild(celda);
        });

const celdaAcciones = document.createElement("td");

const btnQuitar = document.createElement("button");

btnQuitar.textContent = "Quitar";

btnQuitar.className = "btn-eliminar";

btnQuitar.addEventListener("click", () => {

    quitarDelCarrito(producto.productoId);

});

const btnMenos = document.createElement("button");

btnMenos.textContent = "-";
btnMenos.className = "btn-cantidad";

btnMenos.addEventListener("click", () => {
    cambiarCantidad(producto.productoId, -1);
});

const btnMas = document.createElement("button");

btnMas.textContent = "+";
btnMas.className = "btn-cantidad";

btnMas.addEventListener("click", () => {
    cambiarCantidad(producto.productoId, 1);
});

celdaAcciones.appendChild(btnMenos);
celdaAcciones.appendChild(btnMas);

celdaAcciones.appendChild(btnQuitar);

fila.appendChild(celdaAcciones);

        tabla.appendChild(fila);
    });

    document.getElementById("totalVenta").textContent =
        total.toFixed(2);

    document.getElementById("btnConfirmarVenta").disabled =
        carrito.length === 0;
}

function quitarDelCarrito(productoId) {

    carrito = carrito.filter(
        p => p.productoId !== productoId
    );

    mostrarCarrito();
}

function cambiarCantidad(productoId, cambio) {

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

        carrito = [];

        mostrarCarrito();
    });

document.getElementById("menuVentas")
    .addEventListener("click", () => {

        document.getElementById("seccionVentas")
            .scrollIntoView({ behavior: "smooth" });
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
        btnConfirmar.disabled = true;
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
            ventaEnProceso = false;
            btnConfirmar.disabled = carrito.length === 0;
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

        mostrarHistorial(ventas);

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

document.getElementById("menuHistorial")
    .addEventListener("click", () => {

        document.getElementById("seccionHistorial")
            .scrollIntoView({ behavior: "smooth" });

        cargarHistorial();
    });