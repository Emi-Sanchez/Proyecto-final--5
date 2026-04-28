document.addEventListener('DOMContentLoaded', () => {
    // --- REFERENCIAS AL LOGIN ---
    const vistaLogin = document.getElementById('vista-login');
    const vistaPrincipal = document.getElementById('vista-principal');
    const btnIngresarLogin = document.getElementById('btn-ingresar-login');
    const userInput = document.getElementById('user-input');
    const passInput = document.getElementById('pass-input');
    const nombreDisplay = document.getElementById('nombre-usuario-display');

    // --- REFERENCIAS A NAVEGACIÓN ---
    const btnInicio = document.getElementById('btn-inicio');
    const btnInventario = document.getElementById('btn-inventario');
    const btnCerrarSesion = document.getElementById('btn-cerrarsesion');
    const panelInicio = document.getElementById('panel-inicio');
    const panelInventario = document.getElementById('panel-inventario');

    // --- REFERENCIAS AL MODAL ---
    const modal = document.getElementById('modal-producto');
    const btnAbrirModal = document.getElementById('btn-abrir-modal');
    const btnCancelar = document.getElementById('btn-cancelar');
    const btnGuardar = document.getElementById('btn-guardar-sql');

    // 1. LÓGICA DE SESIÓN (LOGIN)
    // Verificar si ya hay una sesión activa al cargar
    const usuarioSesion = localStorage.getItem('usuarioLogueado');
    if (usuarioSesion) {
        loguearUsuario(usuarioSesion);
    }

    btnIngresarLogin.onclick = async () => {
        const usuario = userInput.value;
        const password = passInput.value;

        if (!usuario || !password) {
            alert("Por favor, ingresa tus credenciales");
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario, password })
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem('usuarioLogueado', data.nombre);
                loguearUsuario(data.nombre);
            } else {
                alert("Usuario o contraseña incorrectos");
            }
        } catch (error) {
            alert("Error crítico: No se pudo conectar con el servidor Python");
        }
    };

    function loguearUsuario(nombre) {
        vistaLogin.style.display = 'none';
        vistaPrincipal.style.display = 'block';
        nombreDisplay.textContent = nombre;
    }

    btnCerrarSesion.onclick = () => {
        localStorage.removeItem('usuarioLogueado');
        location.reload(); // Reinicia la página para volver al login
    };

    // 2. NAVEGACIÓN DE PANELES
    btnInicio.onclick = () => {
        panelInicio.style.display = 'block';
        panelInventario.style.display = 'none';
        btnInicio.classList.add('active');
        btnInventario.classList.remove('active');
    };

    btnInventario.onclick = () => {
        panelInicio.style.display = 'none';
        panelInventario.style.display = 'block';
        btnInicio.classList.remove('active');
        btnInventario.classList.add('active');
        cargarProductos();
    };

    // 3. MODAL(ventana de agregar productos) Y PRODUCTOS
    btnAbrirModal.onclick = () => modal.style.display = 'flex';
    btnCancelar.onclick = () => modal.style.display = 'none';

    btnGuardar.onclick = async () => {
        const nombre = document.getElementById('nombre-prod').value;
        const stock = document.getElementById('stock-prod').value;
        const precio = document.getElementById('precio-prod').value;
        const categoria = document.getElementById('categoria-prod').value;
        const estado = document.getElementById('estado-prod').value;

        if (!nombre || !stock || !precio) {
            alert("Por favor rellena todos los campos");
            return;
        }

        const datos = {
            Nombre: nombre,
            Stock: parseInt(stock),
            Precio: parseFloat(precio),
            Categoria: categoria,
            Estado: estado
        };

        try {
            const response = await fetch('http://127.0.0.1:5000/api/productos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });

            if (response.ok) {
                alert("¡Guardado con éxito en la base de datos!");
                modal.style.display = 'none';
                limpiarFormulario();
                cargarProductos();
            } else {
                const err = await response.json();
                alert("Error: " + err.error);
            }
        } catch (error) {
            alert("Error de conexión");
        }
    };

    function limpiarFormulario() {
        document.getElementById('nombre-prod').value = "";
        document.getElementById('stock-prod').value = "";
        document.getElementById('precio-prod').value = "";
    }
});

// FUNCIÓN DE CARGA DE TABLA
async function cargarProductos() {
    const tabla = document.getElementById('cuerpo-tabla-inventario');
    if (!tabla) return; 

    try {
        const res = await fetch('http://127.0.0.1:5000/api/productos');
        const productos = await res.json();
        tabla.innerHTML = "";
        productos.forEach(p => {
            tabla.innerHTML += `
                <tr>
                    
                    <td><input type="checkbox" ${p.Activo == 1 || p.Activo === true ? 'checked' : ''} disabled></td>
                    <td>${p.Nombre}</td>
                    <td>${p.Categoria}</td>
                    <td>$${p.Precio}</td>
                    <td>${p.Stock}</td>
                </tr>`;
        });
    } catch (e) {
        console.error("Error al cargar tabla", e);
    }
}