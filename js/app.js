// Clase principal de la aplicación
class SportRentApp {
    constructor() {
        this.auth = new AuthManager();
        this.reservas = new ReservasManager();
        this.carrito = new CarritoManager();
        this.foro = new ForoManager();
        this.admin = new AdminManager();
        this.currentUser = null;
        this.sessionStartTime = null;
        
        this.init();
    }

    init() {
        // Inicializar componentes
        this.auth.init();
        this.reservas.init();
        this.carrito.init();
        this.foro.init();
        this.admin.init();

        // Configurar event listeners
        this.setupEventListeners();
        
        // Verificar autenticación al cargar
        this.checkAuthStatus();
        
        // Iniciar temporizador de sesión
        this.startSessionTimer();
        
        console.log('SportRent App inicializada');
    }

    setupEventListeners() {
        // Navegación móvil
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('navMenu');
        
        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
        }

        // Cerrar menú al hacer clic en enlace (móvil)
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Carrusel principal
        this.setupCarousel();

        // Botón explorar
        const explorarBtn = document.getElementById('explorarBtn');
        if (explorarBtn) {
            explorarBtn.addEventListener('click', () => {
                document.getElementById('deportes').scrollIntoView({ 
                    behavior: 'smooth' 
                });
            });
        }

        // Tarjetas de deportes
        document.querySelectorAll('.deporte-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('info-btn')) {
                    const deporte = card.dataset.deporte;
                    this.mostrarInfoDeporte(deporte);
                }
            });
        });

        // Botones de información
        document.querySelectorAll('.info-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = e.target.closest('.deporte-card');
                const deporte = card.dataset.deporte;
                this.reservas.mostrarModalReserva(deporte);
            });
        });

        // Cerrar modales
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.cerrarModal(modal);
            });
        });

        // Cerrar modales al hacer clic fuera
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.cerrarModal(modal);
                }
            });
        });

        // Tabs de autenticación
        document.querySelectorAll('.tab-btn').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                this.switchAuthTab(tabName);
            });
        });
    }

    setupCarousel() {
        const carousel = document.getElementById('mainCarousel');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (!carousel || !prevBtn || !nextBtn) return;

        const slides = carousel.querySelectorAll('.carousel-slide');
        let currentSlide = 0;

        function showSlide(index) {
            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === index);
            });
        }

        function nextSlide() {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }

        function prevSlide() {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            showSlide(currentSlide);
        }

        prevBtn.addEventListener('click', prevSlide);
        nextBtn.addEventListener('click', nextSlide);

        // Auto-avance cada 5 segundos
        setInterval(nextSlide, 5000);
    }

    switchAuthTab(tabName) {
        // Actualizar botones activos
        document.querySelectorAll('.tab-btn').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // Mostrar formulario activo
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.toggle('active', form.id === `${tabName}Form`);
        });
    }

    cerrarModal(modal) {
        if (modal) {
            modal.style.display = 'none';
        }
    }

    checkAuthStatus() {
        this.currentUser = this.auth.getCurrentUser();
        this.updateUIForAuth();
    }

    updateUIForAuth() {
        const navAuth = document.getElementById('navAuth');
        if (!navAuth) return;

        if (this.currentUser) {
            navAuth.innerHTML = `
                <div class="user-menu">
                    <span>Hola, ${this.currentUser.nombre}</span>
                    <button id="logoutBtn">Cerrar Sesión</button>
                    ${this.currentUser.tipo === 'admin' ? 
                        '<button id="adminPanelBtn">Panel Admin</button>' : 
                        '<button id="userPanelBtn">Mi Panel</button>'
                    }
                </div>
            `;

            // Event listeners para botones del menú de usuario
            document.getElementById('logoutBtn')?.addEventListener('click', () => {
                this.auth.logout();
                this.checkAuthStatus();
            });

            document.getElementById('adminPanelBtn')?.addEventListener('click', () => {
                this.admin.mostrarPanel();
            });

            document.getElementById('userPanelBtn')?.addEventListener('click', () => {
                this.mostrarPanelUsuario();
            });
        } else {
            navAuth.innerHTML = '<button id="loginBtn">Iniciar Sesión</button>';
            document.getElementById('loginBtn')?.addEventListener('click', () => {
                this.auth.mostrarModal();
            });
        }
    }

    mostrarInfoDeporte(deporte) {
        const info = {
            tenis: {
                titulo: 'Canchas de Tenis',
                descripcion: 'Canchas profesionales de arcilla y cemento, equipadas con iluminación para partidos nocturnos.',
                precio: 50,
                horarios: '6:00 AM - 10:00 PM'
            },
            natacion: {
                titulo: 'Piscinas',
                descripcion: 'Piscinas semiolímpicas climatizadas y piscinas recreativas para toda la familia.',
                precio: 30,
                horarios: '5:00 AM - 9:00 PM'
            },
            futbol: {
                titulo: 'Canchas de Fútbol',
                descripcion: 'Canchas de césped natural y sintético, ideales para partidos amistosos y torneos.',
                precio: 80,
                horarios: '7:00 AM - 11:00 PM'
            }
        };

        const data = info[deporte];
        if (data) {
            alert(`${data.titulo}\n\n${data.descripcion}\n\nPrecio: $${data.precio} por hora\nHorarios: ${data.horarios}`);
        }
    }

    mostrarPanelUsuario() {
        const reservasUsuario = this.reservas.getReservasUsuario(this.currentUser.id);
        const sessionTime = this.getSessionTime();
        
        const panelHTML = `
            <div class="modal">
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <div class="panel-container">
                        <div class="panel-header">
                            <div class="user-info">
                                <div class="user-avatar">
                                    ${this.currentUser.nombre.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3>${this.currentUser.nombre}</h3>
                                    <p>${this.currentUser.email}</p>
                                </div>
                            </div>
                            <div class="session-time">
                                Tiempo en sesión: ${sessionTime}
                            </div>
                        </div>
                        
                        <div class="reservas-usuario">
                            <h4>Mis Reservas</h4>
                            ${reservasUsuario.length > 0 ? 
                                this.generarListaReservas(reservasUsuario) : 
                                '<p>No tienes reservas activas</p>'
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', panelHTML);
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

    generarListaReservas(reservas) {
        return `
            <div class="reservas-list">
                ${reservas.map(reserva => `
                    <div class="reserva-item">
                        <strong>${reserva.deporte}</strong>
                        <p>Cancha: ${reserva.cancha}</p>
                        <p>Fecha: ${reserva.fecha}</p>
                        <p>Horas: ${reserva.horas}</p>
                        <p>Total: $${reserva.total}</p>
                        <p>Estado: ${reserva.estado}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    startSessionTimer() {
        this.sessionStartTime = new Date();
        
        // Actualizar cada minuto
        setInterval(() => {
            if (this.currentUser) {
                this.actualizarTiempoSesion();
            }
        }, 60000);
    }

    getSessionTime() {
        if (!this.sessionStartTime) return '0 min';
        
        const now = new Date();
        const diff = now - this.sessionStartTime;
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 60) {
            return `${minutes} min`;
        } else {
            const hours = Math.floor(minutes / 60);
            const remainingMinutes = minutes % 60;
            return `${hours}h ${remainingMinutes}min`;
        }
    }

    actualizarTiempoSesion() {
        const sessionTimeElement = document.querySelector('.session-time');
        if (sessionTimeElement) {
            sessionTimeElement.textContent = `Tiempo en sesión: ${this.getSessionTime()}`;
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SportRentApp();
});