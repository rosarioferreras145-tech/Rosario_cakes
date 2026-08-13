let carrito = JSON.parse(localStorage.getItem('carritoRosarioCakes')) || [];

function guardarCarrito() {
    localStorage.setItem('carritoRosarioCakes', JSON.stringify(carrito));
    console.log('Carrito guardado en localStorage:', carrito);
    renderizarCarrito();
}

function agregarAlCarrito(nombre, precio, tipo) {
    const existente = carrito.find(item => item.nombre === nombre && item.precio === precio);
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({ nombre, precio, tipo, cantidad: 1 });
    }
    guardarCarrito();
    alert(`¡${nombre} añadido al carrito!`);
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarrito();
}

function cambiarCantidad(index, delta) {
    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    guardarCarrito();
}

function calcularTotal() {
    return carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
}

function renderizarCarrito() {
    const listaCarrito = document.getElementById('lista-carrito');
    const contadorCarrito = document.getElementById('contador-carrito');
    const totalCarrito = document.getElementById('total-carrito');

    if (!listaCarrito || !contadorCarrito || !totalCarrito) return;

    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    contadorCarrito.textContent = `${totalItems} producto${totalItems !== 1 ? 's' : ''}`;

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p id="carrito-vacio" style="margin: 0; color: #777;">Aún no has agregado productos.</p>';
        totalCarrito.textContent = 'RD$ 0.00';
        return;
    }

    let html = '';
    carrito.forEach((item, index) => {
        html += `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; padding:8px; background:#fff; border-bottom:1px solid #f0e6d6;">
                <div style="flex:1; min-width:140px;">
                    <strong style="color:#5a4a33; font-size:0.9rem;">${item.nombre}</strong>
                    <p style="margin:2px 0; color:#666; font-size:0.85rem;">RD$ ${item.precio.toFixed(2)} c/u</p>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                    <button onclick="cambiarCantidad(${index}, -1)" style="background:#f0f0f0; border:1px solid #ccc; border-radius:4px; width:24px; height:24px; cursor:pointer;">-</button>
                    <span style="font-weight:bold; min-width:20px; text-align:center;">${item.cantidad}</span>
                    <button onclick="cambiarCantidad(${index}, 1)" style="background:#f0f0f0; border:1px solid #ccc; border-radius:4px; width:24px; height:24px; cursor:pointer;">+</button>
                    <button onclick="eliminarDelCarrito(${index})" style="background:#ff6b6b; color:white; border:none; border-radius:4px; padding:4px 8px; cursor:pointer; font-size:0.8rem;">✕</button>
                </div>
                <div style="font-weight:700; color:#5a4a33; min-width:80px; text-align:right;">
                    RD$ ${(item.precio * item.cantidad).toFixed(2)}
                </div>
            </div>
        `;
    });

    listaCarrito.innerHTML = html;
    totalCarrito.textContent = `RD$ ${calcularTotal().toFixed(2)}`;
}

function limpiarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        carrito = [];
        guardarCarrito();
        document.getElementById('nombre-cliente-carrito').value = '';
        document.getElementById('email-cliente-carrito').value = '';
        document.getElementById('telefono-cliente-carrito').value = '';
        document.getElementById('nota-carrito').value = '';
    }
}

function validarPedido() {
    const nombre = document.getElementById('nombre-cliente-carrito').value.trim();
    const email = document.getElementById('email-cliente-carrito').value.trim();
    const telefono = document.getElementById('telefono-cliente-carrito').value.trim();
    const nota = document.getElementById('nota-carrito').value.trim();

    if (carrito.length === 0) {
        alert('Tu carrito está vacío. Agrega productos antes de confirmar.');
        return false;
    }
    if (!nombre) {
        alert('Por favor ingresa tu nombre.');
        return false;
    }
    if (!email) {
        alert('Por favor ingresa tu correo electrónico.');
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Por favor ingresa un correo electrónico válido.');
        return false;
    }
    return { nombre, email, telefono, nota };
}

function generarFilasTablaPedido() {
    let filas = '';
    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        filas += `
            <tr>
                <td style="padding:12px; border-bottom:1px solid #f0e6d6; color:#666; font-size:14px; vertical-align:top;">${item.nombre}</td>
                <td style="padding:12px; border-bottom:1px solid #f0e6d6; color:#666; font-size:14px; text-align:center; vertical-align:top;">${item.cantidad}</td>
                <td style="padding:12px; border-bottom:1px solid #f0e6d6; color:#666; font-size:14px; text-align:right; vertical-align:top;">RD$ ${item.precio.toFixed(2)}</td>
                <td style="padding:12px; border-bottom:1px solid #f0e6d6; color:#666; font-size:14px; text-align:right; vertical-align:top;">RD$ ${subtotal.toFixed(2)}</td>
            </tr>
        `;
    });
    const total = calcularTotal();
    filas += `
        <tr>
            <td colspan="3" style="padding:15px 12px 15px 0; border-bottom:none; color:#b88a2c; font-weight:bold; font-size:16px; text-align:right;">TOTAL:</td>
            <td style="padding:15px 0 15px 12px; border-bottom:none; color:#b88a2c; font-weight:bold; font-size:16px; text-align:right;">RD$ ${total.toFixed(2)}</td>
        </tr>
    `;
    return filas;
}

function generarResumenTexto(datos) {
    const fecha = new Date().toLocaleString('es-DO');
    let texto = `FECHA: ${fecha}\n`;
    texto += `CLIENTE: ${datos.nombre}\n`;
    texto += `EMAIL: ${datos.email}\n`;
    if (datos.telefono) texto += `TELÉFONO: ${datos.telefono}\n`;
    if (datos.nota) texto += `NOTAS: ${datos.nota}\n`;
    texto += `\n-----------------------------\n`;
    texto += `DETALLE DEL PEDIDO:\n`;
    texto += `-----------------------------\n`;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        texto += `${item.nombre} x${item.cantidad} - RD$ ${item.precio.toFixed(2)} c/u = RD$ ${subtotal.toFixed(2)}\n`;
    });

    const total = calcularTotal();
    texto += `-----------------------------\n`;
    texto += `TOTAL: RD$ ${total.toFixed(2)}\n`;
    texto += `-----------------------------\n\n`;
    texto += `Gracias por tu compra en Rosario Cakes!`;
    return texto;
}

function mostrarResumenModal() {
    const datos = validarPedido();
    if (!datos) return;

    const resumenTexto = generarResumenTexto(datos);
    document.getElementById('resumen-pedido').innerText = resumenTexto;
    document.getElementById('modal-confirmacion').style.display = 'block';
}

function enviarWhatsApp() {
    const datos = validarPedido();
    if (!datos) return;

    let mensaje = `Hola Rosario Cakes, quiero realizar el siguiente pedido:\n\n`;
    mensaje += generarResumenTexto(datos);

    const url = `https://wa.me/18497854475?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
    cerrarModal();
}

const EMAILJS_SERVICE_ID = 'service_1tqfxnb';
const EMAILJS_TEMPLATE_ID = 'template_5ygr8ca';

function enviarFacturaEmailJS() {
    const datos = validarPedido();
    if (!datos) return;

    const resumenTexto = generarResumenTexto(datos);

    const params = {
        to_name: datos.nombre,
        to_email: datos.email,
        telefono: datos.telefono || 'No proporcionado',
        nota: datos.nota || 'Sin notas',
        mensaje: resumenTexto,
        filas_pedido: generarFilasTablaPedido()
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params)
        .then(function(response) {
            alert('¡Factura enviada a ' + datos.email + '!');
            carrito = [];
            guardarCarrito();
            limpiarFormulario();
        }, function(error) {
            alert('Hubo un error al enviar la factura. Por favor intenta nuevamente.');
        });
}

function limpiarFormulario() {
    document.getElementById('nombre-cliente-carrito').value = '';
    document.getElementById('email-cliente-carrito').value = '';
    document.getElementById('telefono-cliente-carrito').value = '';
    document.getElementById('nota-carrito').value = '';
}

function enviarGmail() {
    const datos = validarPedido();
    if (!datos) return;

    const resumenTexto = generarResumenTexto(datos);
    const params = {
        to_name: datos.nombre,
        to_email: datos.email,
        telefono: datos.telefono || 'No proporcionado',
        nota: datos.nota || 'Sin notas',
        mensaje: resumenTexto,
        filas_pedido: generarFilasTablaPedido()
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params)
        .then(function(response) {
            alert('¡Factura enviada a ' + datos.email + '!');
            cerrarModal();
        }, function(error) {
            alert('Hubo un error al enviar la factura. Por favor intenta nuevamente.');
        });
}

function cerrarModal() {
    document.getElementById('modal-confirmacion').style.display = 'none';
}

document.addEventListener("DOMContentLoaded", function() {
    renderizarCarrito();

    const btnConfirmar = document.getElementById('btn-confirmar-pedido');
    const btnLimpiar = document.getElementById('btn-limpiar-carrito');

    if (btnConfirmar) btnConfirmar.addEventListener('click', enviarFacturaEmailJS);
    if (btnLimpiar) btnLimpiar.addEventListener('click', limpiarCarrito);

    const contenedorBizcochos = document.getElementById('galeria-bizcochos-directa');
    if (contenedorBizcochos) {
        const masas = ["Masa de Vainilla Fina", "Masa de Chocolate Húmedo", "Masa Red Velvet", "Masa de Almendras", "Masa Marmoleada"];
        const rellenos = ["Dulce de Leche Artesanal", "Mermelada de Fresa", "Crema Pastelera", "Ganache de Chocolate", "Crema de Chinola"];
        const coberturas = ["Suspiro Dominicano Tradicional", "Crema de Mantequilla", "Merengue Suizo", "Ganache Brillante"];

        let htmlBizcochos = '';
        for (let i = 1; i <= 42; i++) {
            let precio = 1000 + (i * 75);
            
            let masa = masas[(i - 1) % masas.length];
            let relleno = rellenos[(i * 3) % rellenos.length];
            let cobertura = coberturas[(i * 2) % coberturas.length];
            
            let nombreCompleto = `${masa} con ${relleno} y cobertura de ${cobertura}`;
            let descripcionCorta = `Relleno: ${relleno} | Cobertura: ${cobertura}`;

            htmlBizcochos += `
                <div class="producto-item" style="border: 1px solid #ddd; padding: 12px; border-radius: 8px; text-align: center; background: #fff; display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <img src="IMG/bizcochos/bizcocho${i}.jpg" alt="Bizcocho ${i}" style="width: 100%; height: 130px; object-fit: cover; border-radius: 6px;" onerror="this.src='https://via.placeholder.com/150?text=Rosario+Cakes'">
                        <h4 style="margin: 10px 0 4px; font-size: 0.88em; color: #333; font-weight: bold;">${masa}</h4>
                        <p style="font-size: 0.78em; color: #555; margin-bottom: 8px; line-height: 1.3;">${descripcionCorta}</p>
                    </div>
                    <div>
                        <p style="color: #28a745; font-weight: bold; margin-bottom: 8px; font-size: 0.95em;">RD$ ${precio.toLocaleString('es-DO', {minimumFractionDigits: 2})}</p>
                        <button type="button" class="btn btn-sm btn-primary" onclick="agregarAlCarrito('${nombreCompleto}', ${precio}, 'Bizcocho')" style="background: #007bff; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; width: 100%; font-weight: 600;">Añadir</button>
                    </div>
                </div>
            `;
        }
        contenedorBizcochos.innerHTML = htmlBizcochos;
    }

    const contenedorPostres = document.getElementById('galeria-postres-directa');
    if (contenedorPostres) {
        const tiposPostres = [
            "Suspiro Relleno de Dulce de Leche", "Mini Cake de Chocolate Húmedo", "Tartaleta de Frutas Frescas", 
            "Brownie Artesanal con Nueces", "Crocante de Vainilla Fina", "Alfajor Tradicional Relleno"
        ];

        let htmlPostres = '';
        for (let i = 1; i <= 18; i++) {
            let ext = (i >= 16) ? 'jpeg' : 'jpg';
            let precio = 200 + (i * 35);
            
            let nombrePostre = tiposPostres[(i - 1) % tiposPostres.length];
            let descPostre = `Elaborado artesanalmente con ingredientes frescos y de alta calidad.`;

            htmlPostres += `
                <div class="producto-item" style="border: 1px solid #ddd; padding: 12px; border-radius: 8px; text-align: center; background: #fff; display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <img src="IMG/postres/postre${i}.${ext}" alt="Postre ${i}" style="width: 100%; height: 130px; object-fit: cover; border-radius: 6px;" onerror="this.src='https://via.placeholder.com/150?text=Rosario+Cakes'">
                        <h4 style="margin: 10px 0 4px; font-size: 0.9em; color: #333; font-weight: bold;">${nombrePostre}</h4>
                        <p style="font-size: 0.78em; color: #555; margin-bottom: 8px; line-height: 1.3;">${descPostre}</p>
                    </div>
                    <div>
                        <p style="color: #28a745; font-weight: bold; margin-bottom: 8px; font-size: 0.95em;">RD$ ${precio.toLocaleString('es-DO', {minimumFractionDigits: 2})}</p>
                        <button type="button" class="btn btn-sm btn-primary" onclick="agregarAlCarrito('${nombrePostre}', ${precio}, 'Postre Fino')" style="background: #007bff; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; width: 100%; font-weight: 600;">Añadir</button>
                    </div>
                </div>
            `;
        }
        contenedorPostres.innerHTML = htmlPostres;
    }
});