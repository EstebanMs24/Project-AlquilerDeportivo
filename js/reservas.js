// Gestor de Reservas
class ReservasManager {
    constructor() {
        this.reservas = JSON.parse(localStorage.getItem('sportrent_reservas')) || [];
        this.inventario = JSON.parse(localStorage.getItem('sportrent_inventario')) || this.inicializarInventario();
        this.currentDate = new Date();
        this.selectedDate = null;
        this.selectedCancha = null;
        this.init();
    }

    init() {
        this.setupReservaModal();
        this.generarCalendario();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Navegación del calendario
        document.getElementById('prevMonth')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.generarCalendario();
        });

        document.getElementById('nextMonth')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.generarCalendario();
        });

        // Selector de cancha
        document.getElementById('selectCancha')?.addEventListener('change', (e) => {
            this.selectedCancha = e.target.value;
            this.actualizarInfoReserva();
        });

        // Selector de horas
        document.getElementById('selectHoras')?.addEventListener('change', () => {
            this.actualizarInfoReserva();
        });
    }

    inicializarInventario() {
        const inventarioBase = {
            tenis: {
                balones: 50,
                raquetas: 20,
                redes: 10
            },
            natacion: {
                flotadores: 100,
                gafas: 30,
                gorros: 50
            },
            futbol: {
                balones: 40,
                redes: 8,
                conos: 60
            }
        };
        
        localStorage.setItem('sportrent_inventario', JSON.stringify(inventarioBase));
        return inventarioBase;
    }

    setupReservaModal() {
        const addToCartBtn = document.getElementById('addToCartBtn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => {
                this.agregarReservaAlCarrito();
            });
        }
    }

    mostrarModalReserva(deporte) {
        const modal = document.getElementById('reservaModal');
        const modalTitle = document.getElementById('modalTitle');
        
        if (!modal || !modalTitle) return;

        const deportesInfo = {
            tenis: { nombre: 'Cancha de Tenis', precio: 50 },
            natacion: { nombre: 'Piscina', precio: 30 },
            futbol: { nombre: 'Cancha de Fútbol', precio: 80 }
        };

        const info = deportesInfo[deporte];
        if (info) {
            modalTitle.textContent = `Reservar ${info.nombre}`;
            document.getElementById('precioHora').textContent = info.precio;
            
            // Resetear selecciones
            this.selectedDate = null;
            this.selectedCancha = null;
            document.getElementById('selectCancha').value = '';
            document.getElementById('selectHoras').value = '2';
            
            // Actualizar información
            this.actualizarInfoReserva();
            
            modal.style.display = 'block';
        }
    }

    generarCalendario() {
        const calendarioDias = document.getElementById('calendarioDias');
        const currentMonth = document.getElementById('currentMonth');
        
        if (!calendarioDias || !currentMonth) return;

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        // Actualizar título del mes
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                          'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        currentMonth.textContent = `${monthNames[month]} ${year}`;

        // Primer día del mes
        const firstDay = new Date(year, month, 1);
        // Último día del mes
        const lastDay = new Date(year, month + 1, 0);
        // Día de la semana del primer día (0 = Domingo, 6 = Sábado)
        const firstDayOfWeek = firstDay.getDay();

        let html = '';

        // Días del mes anterior
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            html += `<div class="calendario-dia otro-mes">${day}</div>`;
        }

        // Días del mes actual
        const today = new Date();
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === today.toDateString();
            const isAvailable = this.verificarDisponibilidad(date);
            const isSelected = this.selectedDate && this.selectedDate.toDateString() === date.toDateString();
            
            let className = 'calendario-dia';
            if (isToday) className += ' hoy';
            if (isAvailable) className += ' disponible';
            if (!isAvailable) className += ' ocupado';
            if (isSelected) className += ' seleccionado';

            html += `<div class="${className}" data-date="${date.toISOString()}">${day}</div>`;
        }

        // Días del siguiente mes para completar la cuadrícula
        const totalCells = 42; // 6 semanas * 7 días
        const remainingCells = totalCells - (firstDayOfWeek + lastDay.getDate());
        for (let day = 1; day <= remainingCells; day++) {
            html += `<div class="calendario-dia otro-mes">${day}</div>`;
        }

        calendarioDias.innerHTML = html;

        // Agregar event listeners a los días disponibles
        calendarioDias.querySelectorAll('.calendario-dia.disponible').forEach(day => {
            day.addEventListener('click', () => {
                this.seleccionarFecha(day);
            });
        });
    }

    verificarDisponibilidad(fecha) {
        // No permitir reservas en el pasado
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (fecha < today) return false;

        // No permitir reservas los domingos (día de mantenimiento)
        if (fecha.getDay() === 0) return false;

        // Verificar si ya hay muchas reservas para esa fecha
        const fechaStr = fecha.toISOString().split('T')[0];
        const reservasDia = this.reservas.filter(r => r.fecha === fechaStr);
        
        // Máximo 20 reservas por día
        return reservasDia.length < 20;
    }

    seleccionarFecha(elemento) {
        // Limpiar selección anterior
        document.querySelectorAll('.calendario-dia.seleccionado').forEach(day => {
            day.classList.remove('seleccionado');
        });
        
        // Seleccionar nuevo día
        elemento.classList.add('seleccionado');
        this.selectedDate = new Date(elemento.dataset.date);
        
        // Actualizar información de reserva
        this.actualizarInfoReserva();
    }

    actualizarInfoReserva() {
        const canchaSeleccionada = document.getElementById('canchaSeleccionada');
        const fechaSeleccionada = document.getElementById('fechaSeleccionada');
        const horasSeleccionadas = document.getElementById('horasSeleccionadas');
        const totalReserva = document.getElementById('totalReserva');
        const addToCartBtn = document.getElementById('addToCartBtn');

        const precioHora = parseInt(document.getElementById('precioHora').textContent);
        const horas = parseInt(document.getElementById('selectHoras').value) || 2;
        const cancha = document.getElementById('selectCancha').value;

        // Actualizar información
        if (canchaSeleccionada) {
            canchaSeleccionada.textContent = this.getCanchaNombre(cancha) || '-';
        }

        if (fechaSeleccionada) {
            fechaSeleccionada.textContent = this.selectedDate ? 
                this.selectedDate.toLocaleDateString('es-ES') : '-';
        }

        if (horasSeleccionadas) {
            horasSeleccionadas.textContent = horas;
        }

        if (totalReserva) {
            totalReserva.textContent = precioHora * horas;
        }

        // Habilitar/deshabilitar botón
        if (addToCartBtn) {
            addToCartBtn.disabled = !this.selectedDate || !cancha;
        }
    }

    getCanchaNombre(canchaId) {
        const canchas = {
            marte1: 'Cancha Marte 1',
            marte2: 'Cancha Marte 2',
            aristigol: 'Cancha Aristigol',
            envigado: 'Cancha Envigado'
        };
        return canchas[canchaId];
    }

    agregarReservaAlCarrito() {
        if (!this.selectedDate || !this.selectedCancha) {
            this.mostrarMensaje('Por favor selecciona una fecha y cancha', 'error');
            return;
        }

        const deporte = document.getElementById('modalTitle').textContent.includes('Tenis') ? 'tenis' :
                       document.getElementById('modalTitle').textContent.includes('Piscina') ? 'natacion' : 'futbol';
        
        const precioHora = parseInt(document.getElementById('precioHora').textContent);
        const horas = parseInt(document.getElementById('selectHoras').value);
        const total = precioHora * horas;

        const reserva = {
            id: this.generateId(),
            deporte,
            cancha: this.selectedCancha,
            canchaNombre: this.getCanchaNombre(this.selectedCancha),
            fecha: this.selectedDate.toISOString().split('T')[0],
            horas,
            precioHora,
            total,
            estado: 'pendiente',
            usuarioId: window.app.currentUser?.id
        };

        // Agregar al carrito
        window.app.carrito.agregarAlCarrito(reserva);
        
        // Cerrar modal
        document.getElementById('reservaModal').style.display = 'none';
        
        // Mostrar mensaje
        this.mostrarMensaje('Reserva agregada al carrito', 'success');
    }

    getReservasUsuario(usuarioId) {
        return this.reservas.filter(r => r.usuarioId === usuarioId);
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    mostrarMensaje(mensaje, tipo) {
        // Reutilizar la función de mensajes del AuthManager
        if (window.app && window.app.auth) {
            window.app.auth.mostrarMensaje(mensaje, tipo);
        }
    }
}