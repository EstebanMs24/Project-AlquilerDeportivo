// Gestor del Carrito de Compras
class CarritoManager {
    constructor() {
        this.carrito = JSON.parse(localStorage.getItem('sportrent_carrito')) || [];
        this.init();
    }

    init() {
        this.setupCarritoUI();
        this.actualizarContadorCarrito();
        this.cargarProductosTienda();
    }

    setupCarritoUI() {
        const carritoIcon = document.getElementById('carritoIcon');
        const carritoSidebar = document.getElementById('carritoSidebar');
        const closeCarrito = document.querySelector('.close-carrito');
        const checkoutBtn = document.getElementById('checkoutBtn');

        if (carritoIcon) {
            carritoIcon.addEventListener('click', () => {
                this.mostrarCarrito();
            });
        }

        if (closeCarrito) {
            closeCarrito.addEventListener('click', () => {
                this.ocultarCarrito();
            });
        }

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.procesarPago();
            });
        }
    }

    mostrarCarrito() {
        const carritoSidebar = document.getElementById('carritoSidebar');
        if (carritoSidebar) {
            this.actualizarVistaCarrito();
            carritoSidebar.classList.add('active');
        }
    }

    ocultarCarrito() {
        const carritoSidebar = document.getElementById('carritoSidebar');
        if (carritoSidebar) {
            carritoSidebar.classList.remove('active');
        }
    }

    agregarAlCarrito(item) {
        this.carrito.push(item);
        this.guardarCarrito();
        this.actualizarContadorCarrito();
        this.actualizarVistaCarrito();
    }

    removerDelCarrito(itemId) {
        this.carrito = this.carrito.filter(item => item.id !== itemId);
        this.guardarCarrito();
        this.actualizarContadorCarrito();
        this.actualizarVistaCarrito();
    }

    actualizarContadorCarrito() {
        const carritoCount = document.getElementById('carritoCount');
        if (carritoCount) {
            carritoCount.textContent = this.carrito.length;
        }
    }

    actualizarVistaCarrito() {
        const carritoItems = document.getElementById('carritoItems');
        const carritoTotal = document.getElementById('carritoTotal');
        
        if (!carritoItems || !carritoTotal) return;

        if (this.carrito.length === 0) {
            carritoItems.innerHTML = '<p class="text-center">El carrito está vacío</p>';
            carritoTotal.textContent = '0';
            return;
        }

        let total = 0;
        let itemsHTML = '';

        this.carrito.forEach(item => {
            total += item.total;
            
            const itemType = item.producto ? 'producto' : 'reserva';
            const nombre = item.producto ? item.producto.nombre : `${item.deporte} - ${item.canchaNombre}`;
            const imagen = item.producto ? item.producto.imagen : this.getImagenDeporte(item.deporte);

            itemsHTML += `
                <div class="carrito-item">
                    <img src="${imagen}" alt="${nombre}">
                    <div class="carrito-item-info">
                        <div class="carrito-item-nombre">${nombre}</div>
                        <div class="carrito-item-precio">$${item.total}</div>
                        ${itemType === 'reserva' ? 
                            `<div>${item.horas} horas - ${item.fecha}</div>` : 
                            `<div>Cantidad: 1</div>`
                        }
                    </div>
                    <button class="carrito-item-remove" onclick="window.app.carrito.removerDelCarrito('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });

        carritoItems.innerHTML = itemsHTML;
        carritoTotal.textContent = total;
    }

    getImagenDeporte(deporte) {
        const imagenes = {
            tenis: 'https://images.unsplash.com/photo-1622279457486-62fcc285e6a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            natacion: 'https://images.unsplash.com/photo-1543351611-58f69d7e5836?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            futbol: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
        };
        return imagenes[deporte] || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
    }

    cargarProductosTienda() {
        const tiendaGrid = document.getElementById('tiendaGrid');
        if (!tiendaGrid) return;

        const productos = [
            {
                id: 'p1',
                nombre: 'Raqueta de Tenis Profesional',
                precio: 120,
                imagen: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                categoria: 'tenis'
            },
            {
                id: 'p2',
                nombre: 'Balón de Fútbol Oficial',
                precio: 45,
                imagen: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                categoria: 'futbol'
            },
           
        ];

        let productosHTML = '';

        productos.forEach(producto => {
            productosHTML += `
                <div class="producto-card">
                    <img src="${producto.imagen}" alt="${producto.nombre}">
                    <div class="producto-info">
                        <div class="producto-nombre">${producto.nombre}</div>
                        <div class="producto-precio">$${producto.precio}</div>
                        <button class="add-to-cart" onclick="window.app.carrito.agregarProducto('${producto.id}')">
                            Agregar al Carrito
                        </button>
                    </div>
                </div>
            `;
        });

        tiendaGrid.innerHTML = productosHTML;
    }

    agregarProducto(productoId) {
        const productos = {
            p1: { nombre: 'Raqueta de Tenis Profesional', precio: 120, imagen: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
            p2: { nombre: 'Balón de Fútbol Oficial', precio: 45, imagen: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
            p3: { nombre: 'Gafas de Natación', precio: 25, imagen: 'https://images.unsplash.com/photo-1558618666-fcd25856cd25?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
            p4: { nombre: 'Pelotas de Tenis (3 unidades)', precio: 15, imagen: 'https://images.unsplash.com/photo-1595436089376-0e50c2c80f9a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' }
        };

        const producto = productos[productoId];
        if (producto) {
            const item = {
                id: this.generateId(),
                producto: producto,
                total: producto.precio,
                tipo: 'producto'
            };

            this.agregarAlCarrito(item);
            this.mostrarMensaje('Producto agregado al carrito', 'success');
        }
    }

    procesarPago() {
        if (this.carrito.length === 0) {
            alert('El carrito está vacío');
            return;
        }

        if (!window.app.currentUser) {
            alert('Debes iniciar sesión para completar la compra');
            window.app.auth.mostrarModal();
            return;
        }

        // Simular procesamiento de pago
        const total = this.carrito.reduce((sum, item) => sum + item.total, 0);
        
        // Crear reservas para los items de reserva
        const reservasManager = window.app.reservas;
        this.carrito.forEach(item => {
            if (!item.producto) {
                // Es una reserva
                const reserva = {
                    ...item,
                    usuarioId: window.app.currentUser.id,
                    estado: 'confirmada',
                    fechaReserva: new Date().toISOString()
                };
                
                reservasManager.reservas.push(reserva);
            }
        });

        // Guardar reservas
        localStorage.setItem('sportrent_reservas', JSON.stringify(reservasManager.reservas));

        // Limpiar carrito
        this.carrito = [];
        this.guardarCarrito();
        this.actualizarContadorCarrito();
        this.actualizarVistaCarrito();
        this.ocultarCarrito();

        // Mostrar confirmación
        this.mostrarConfirmacionPago(total);
    }

    mostrarConfirmacionPago(total) {
        const confirmacionHTML = `
            <div class="modal">
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <div class="confirmacion-pago">
                        <i class="fas fa-check-circle" style="font-size: 4rem; color: var(--success-color); margin-bottom: 1rem;"></i>
                        <h3>¡Pago Exitoso!</h3>
                        <p>Tu reserva ha sido confirmada y el pago de <strong>$${total}</strong> ha sido procesado.</p>
                        <p>Recibirás un email de confirmación con los detalles.</p>
                        <button class="cta-button" onclick="this.closest('.modal').remove()">Aceptar</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', confirmacionHTML);
        const modal = document.body.lastElementChild;
        modal.style.display = 'block';

        modal.querySelector('.close').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    guardarCarrito() {
        localStorage.setItem('sportrent_carrito', JSON.stringify(this.carrito));
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    mostrarMensaje(mensaje, tipo) {
        if (window.app && window.app.auth) {
            window.app.auth.mostrarMensaje(mensaje, tipo);
        }
    }
}