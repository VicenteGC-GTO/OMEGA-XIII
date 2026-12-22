let listaProductos = [];
let soloStockBajo = false;
async function cargarProductos() {

    const respuesta = await fetchAutenticado("/productos");
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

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
        await cargarProductos();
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
