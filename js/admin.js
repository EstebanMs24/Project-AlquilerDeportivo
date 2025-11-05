// Gestor del Panel de Administración - Versión Mejorada
class AdminManager {
    constructor() {
        this.init();
    }

    init() {
        // El panel se carga cuando el admin lo solicita
    }

    mostrarPanel() {
        if (!window.app.currentUser || window.app.currentUser.tipo !== 'admin') {
            this.mostrarMensaje('Acceso denegado. Solo administradores pueden acceder a este panel.', 'error');
            return;
        }

        const inventario = window.app.reservas.inventario;
        const usuarios = window.app.auth.users;
        const reservas = window.app.reservas.reservas;

        const panelHTML = `
            <div class="modal admin-modal">
                <div class="modal-content admin-modal-content">
                    <span class="close">&times;</span>
                    
                    <!-- Header del Panel -->
                    <div class="admin-header">
                        <div class="admin-title">
                            <i class="fas fa-cog"></i>
                            <h2>Panel de Administración</h2>
                        </div>
                        <div class="admin-stats-grid">
                            <div class="stat-card primary">
                                <div class="stat-icon">
                                    <i class="fas fa-users"></i>
                                </div>
                                <div class="stat-info">
                                    <h3>${usuarios.length}</h3>
                                    <p>Usuarios Registrados</p>
                                </div>
                            </div>
                            <div class="stat-card success">
                                <div class="stat-icon">
                                    <i class="fas fa-calendar-check"></i>
                                </div>
                                <div class="stat-info">
                                    <h3>${reservas.length}</h3>
                                    <p>Reservas Totales</p>
                                </div>
                            </div>
                            <div class="stat-card warning">
                                <div class="stat-icon">
                                    <i class="fas fa-dollar-sign"></i>
                                </div>
                                <div class="stat-info">
                                    <h3>$${this.calcularIngresos(reservas)}</h3>
                                    <p>Ingresos Totales</p>
                                </div>
                            </div>
                            <div class="stat-card info">
                                <div class="stat-icon">
                                    <i class="fas fa-chart-line"></i>
                                </div>
                                <div class="stat-info">
                                    <h3>${this.calcularOcupacion(reservas)}%</h3>
                                    <p>Tasa de Ocupación</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Navegación por Tabs -->
                    <div class="admin-tabs-container">
                        <div class="admin-tabs">
                            <button class="admin-tab-btn active" data-tab="dashboard">
                                <i class="fas fa-tachometer-alt"></i>
                                Dashboard
                            </button>
                            <button class="admin-tab-btn" data-tab="inventario">
                                <i class="fas fa-boxes"></i>
                                Inventario
                            </button>
                            <button class="admin-tab-btn" data-tab="reservas">
                                <i class="fas fa-calendar-alt"></i>
                                Reservas
                            </button>
                            <button class="admin-tab-btn" data-tab="usuarios">
                                <i class="fas fa-user-friends"></i>
                                Usuarios
                            </button>
                            <button class="admin-tab-btn" data-tab="reportes">
                                <i class="fas fa-chart-bar"></i>
                                Reportes
                            </button>
                        </div>
                    </div>

                    <!-- Contenido de los Tabs -->
                    <div class="admin-content">
                        <!-- Dashboard -->
                        <div class="tab-content active" id="dashboardTab">
                            <div class="dashboard-grid">
                                <div class="dashboard-card large">
                                    <h3><i class="fas fa-chart-pie"></i> Resumen General</h3>
                                    <div class="resumen-stats">
                                        <div class="resumen-item">
                                            <span class="label">Reservas Hoy:</span>
                                            <span class="value">${this.getReservasHoy(reservas)}</span>
                                        </div>
                                        <div class="resumen-item">
                                            <span class="label">Reservas Esta Semana:</span>
                                            <span class="value">${this.getReservasSemana(reservas)}</span>
                                        </div>
                                        <div class="resumen-item">
                                            <span class="label">Ingresos del Mes:</span>
                                            <span class="value">$${this.getIngresosMes(reservas)}</span>
                                        </div>
                                        <div class="resumen-item">
                                            <span class="label">Usuarios Nuevos:</span>
                                            <span class="value">${this.getUsuariosNuevos(usuarios)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="dashboard-card">
                                    <h3><i class="fas fa-trophy"></i> Deportes Populares</h3>
                                    <div class="deportes-populares">
                                        ${this.generarRankingDeportes(reservas)}
                                    </div>
                                </div>

                                <div class="dashboard-card">
                                    <h3><i class="fas fa-bell"></i> Alertas Rápidas</h3>
                                    <div class="alertas-list">
                                        ${this.generarAlertas(inventario, reservas)}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Inventario -->
                        <div class="tab-content" id="inventarioTab">
                            <div class="section-header">
                                <h3><i class="fas fa-boxes"></i> Gestión de Inventario</h3>
                                <button class="btn-primary" onclick="window.app.admin.exportarInventario()">
                                    <i class="fas fa-download"></i> Exportar
                                </button>
                            </div>
                            ${this.generarTablaInventario(inventario)}
                        </div>

                        <!-- Reservas -->
                        <div class="tab-content" id="reservasTab">
                            <div class="section-header">
                                <h3><i class="fas fa-calendar-alt"></i> Gestión de Reservas</h3>
                                <div class="filtros-reservas">
                                    <select id="filtroEstado" class="filtro-select">
                                        <option value="">Todos los estados</option>
                                        <option value="pendiente">Pendientes</option>
                                        <option value="confirmada">Confirmadas</option>
                                        <option value="cancelada">Canceladas</option>
                                        <option value="completada">Completadas</option>
                                    </select>
                                    <select id="filtroDeporte" class="filtro-select">
                                        <option value="">Todos los deportes</option>
                                        <option value="tenis">Tenis</option>
                                        <option value="natacion">Natación</option>
                                        <option value="futbol">Fútbol</option>
                                    </select>
                                    <button class="btn-secondary" onclick="window.app.admin.filtrarReservas()">
                                        <i class="fas fa-filter"></i> Filtrar
                                    </button>
                                </div>
                            </div>
                            ${this.generarTablaReservas(reservas)}
                        </div>

                        <!-- Usuarios -->
                        <div class="tab-content" id="usuariosTab">
                            <div class="section-header">
                                <h3><i class="fas fa-user-friends"></i> Gestión de Usuarios</h3>
                                <button class="btn-primary" onclick="window.app.admin.crearUsuario()">
                                    <i class="fas fa-plus"></i> Nuevo Usuario
                                </button>
                            </div>
                            ${this.generarTablaUsuarios(usuarios)}
                        </div>

                        <!-- Reportes -->
                        <div class="tab-content" id="reportesTab">
                            <div class="section-header">
                                <h3><i class="fas fa-chart-bar"></i> Reportes y Estadísticas</h3>
                                <div class="reporte-actions">
                                    <button class="btn-primary" onclick="window.app.admin.generarReporteMensual()">
                                        <i class="fas fa-file-pdf"></i> Reporte Mensual
                                    </button>
                                    <button class="btn-secondary" onclick="window.app.admin.exportarDatos()">
                                        <i class="fas fa-file-csv"></i> Exportar CSV
                                    </button>
                                </div>
                            </div>
                            <div class="reportes-grid">
                                <div class="reporte-card">
                                    <h4>Reservas por Deporte</h4>
                                    <div class="chart-container">
                                        ${this.generarChartDeportes(reservas)}
                                    </div>
                                </div>
                                <div class="reporte-card">
                                    <h4>Ingresos Mensuales</h4>
                                    <div class="chart-container">
                                        ${this.generarChartIngresos(reservas)}
                                    </div>
                                </div>
                                <div class="reporte-card">
                                    <h4>Usuarios por Mes</h4>
                                    <div class="chart-container">
                                        ${this.generarChartUsuarios(usuarios)}
                                    </div>
                                </div>
                                <div class="reporte-card">
                                    <h4>Estadísticas de Ocupación</h4>
                                    <div class="stats-container">
                                        ${this.generarStatsOcupacion(reservas)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', panelHTML);
        const modal = document.body.lastElementChild;
        modal.style.display = 'block';

        this.setupAdminTabs();
        this.setupCloseModal(modal);
        this.setupEventListeners();
    }

    setupAdminTabs() {
        document.querySelectorAll('.admin-tab-btn').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                
                // Actualizar botones activos
                document.querySelectorAll('.admin-tab-btn').forEach(t => {
                    t.classList.remove('active');
                });
                tab.classList.add('active');

                // Mostrar contenido activo
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tabName}Tab`).classList.add('active');
            });
        });
    }

    setupEventListeners() {
        // Filtros de reservas
        document.getElementById('filtroEstado')?.addEventListener('change', () => {
            this.filtrarReservas();
        });

        document.getElementById('filtroDeporte')?.addEventListener('change', () => {
            this.filtrarReservas();
        });
    }

    setupCloseModal(modal) {
        modal.querySelector('.close').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // ===== DASHBOARD =====
    generarRankingDeportes(reservas) {
        const deportesCount = {};
        reservas.forEach(reserva => {
            deportesCount[reserva.deporte] = (deportesCount[reserva.deporte] || 0) + 1;
        });

        const sortedDeportes = Object.entries(deportesCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);

        if (sortedDeportes.length === 0) {
            return '<p class="no-data">No hay datos de reservas</p>';
        }

        return sortedDeportes.map(([deporte, count], index) => `
            <div class="ranking-item">
                <div class="ranking-position">${index + 1}</div>
                <div class="ranking-info">
                    <span class="deporte-name">${this.formatDeporteNombre(deporte)}</span>
                    <span class="deporte-count">${count} reservas</span>
                </div>
                <div class="ranking-bar">
                    <div class="bar-fill" style="width: ${(count / Math.max(...Object.values(deportesCount))) * 100}%"></div>
                </div>
            </div>
        `).join('');
    }

    generarAlertas(inventario, reservas) {
        const alertas = [];

        // Verificar inventario bajo
        Object.entries(inventario).forEach(([deporte, items]) => {
            Object.entries(items).forEach(([item, cantidad]) => {
                if (cantidad < 10) {
                    alertas.push({
                        tipo: 'warning',
                        mensaje: `Stock bajo de ${this.formatItemNombre(item)} en ${this.formatDeporteNombre(deporte)}: ${cantidad} unidades`
                    });
                }
            });
        });

        // Verificar reservas pendientes
        const reservasPendientes = reservas.filter(r => r.estado === 'pendiente').length;
        if (reservasPendientes > 5) {
            alertas.push({
                tipo: 'info',
                mensaje: `${reservasPendientes} reservas pendientes por confirmar`
            });
        }

        if (alertas.length === 0) {
            return '<div class="alerta success"><i class="fas fa-check-circle"></i> Todo en orden</div>';
        }

        return alertas.map(alerta => `
            <div class="alerta ${alerta.tipo}">
                <i class="fas fa-${alerta.tipo === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                ${alerta.mensaje}
            </div>
        `).join('');
    }

    // ===== INVENTARIO =====
    generarTablaInventario(inventario) {
        return `
            <div class="inventario-grid">
                ${Object.entries(inventario).map(([deporte, items]) => `
                    <div class="inventario-categoria">
                        <div class="categoria-header">
                            <i class="fas fa-${this.getDeporteIcon(deporte)}"></i>
                            <h4>${this.formatDeporteNombre(deporte)}</h4>
                            <span class="items-count">${Object.keys(items).length} items</span>
                        </div>
                        <div class="items-grid">
                            ${Object.entries(items).map(([item, cantidad]) => `
                                <div class="item-card ${cantidad < 10 ? 'low-stock' : ''}">
                                    <div class="item-icon">
                                        <i class="fas fa-${this.getItemIcon(item)}"></i>
                                    </div>
                                    <div class="item-info">
                                        <h5>${this.formatItemNombre(item)}</h5>
                                        <span class="item-stock ${cantidad < 10 ? 'warning' : 'success'}">
                                            ${cantidad} unidades
                                        </span>
                                    </div>
                                    <div class="item-actions">
                                        <div class="cantidad-control">
                                            <button class="btn-minus" onclick="window.app.admin.ajustarInventario('${deporte}', '${item}', -1)">
                                                <i class="fas fa-minus"></i>
                                            </button>
                                            <input type="number" 
                                                   value="${cantidad}" 
                                                   class="cantidad-input"
                                                   onchange="window.app.admin.actualizarInventarioInput('${deporte}', '${item}', this.value)">
                                            <button class="btn-plus" onclick="window.app.admin.ajustarInventario('${deporte}', '${item}', 1)">
                                                <i class="fas fa-plus"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // ===== RESERVAS =====
    generarTablaReservas(reservas) {
        if (reservas.length === 0) {
            return '<div class="no-data-container"><i class="fas fa-calendar-times"></i><p>No hay reservas registradas</p></div>';
        }

        return `
            <div class="table-responsive">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Deporte</th>
                            <th>Cancha</th>
                            <th>Fecha</th>
                            <th>Horas</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${reservas.map(reserva => `
                            <tr class="reserva-row ${reserva.estado}">
                                <td>
                                    <div class="user-cell">
                                        <div class="user-avatar-small">
                                            ${this.getInicialesUsuario(reserva.usuarioId)}
                                        </div>
                                        <div class="user-info">
                                            <span class="user-name">${this.getUsuarioNombre(reserva.usuarioId)}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div class="deporte-cell">
                                        <i class="fas fa-${this.getDeporteIcon(reserva.deporte)}"></i>
                                        ${this.formatDeporteNombre(reserva.deporte)}
                                    </div>
                                </td>
                                <td>${reserva.canchaNombre || reserva.cancha}</td>
                                <td>
                                    <div class="fecha-cell">
                                        <span class="fecha">${this.formatFecha(reserva.fecha)}</span>
                                        <span class="hora">${reserva.hora || '14:00'}</span>
                                    </div>
                                </td>
                                <td>
                                    <span class="horas-badge">${reserva.horas}h</span>
                                </td>
                                <td>
                                    <span class="precio">$${reserva.total}</span>
                                </td>
                                <td>
                                    <span class="estado-badge ${reserva.estado}">
                                        <i class="fas fa-${this.getEstadoIcon(reserva.estado)}"></i>
                                        ${this.formatEstado(reserva.estado)}
                                    </span>
                                </td>
                                <td>
                                    <div class="action-buttons">
                                        <button class="btn-action edit" onclick="window.app.admin.editarReserva('${reserva.id}')" title="Editar">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn-action delete" onclick="window.app.admin.eliminarReserva('${reserva.id}')" title="Eliminar">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                        <button class="btn-action view" onclick="window.app.admin.verDetallesReserva('${reserva.id}')" title="Ver detalles">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="table-footer">
                <div class="table-info">
                    Mostrando ${reservas.length} reservas
                </div>
                <div class="table-pagination">
                    <button class="btn-pagination" disabled>Anterior</button>
                    <span class="pagination-info">Página 1 de 1</span>
                    <button class="btn-pagination" disabled>Siguiente</button>
                </div>
            </div>
        `;
    }

    // ===== USUARIOS =====
    generarTablaUsuarios(usuarios) {
        return `
            <div class="table-responsive">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Contacto</th>
                            <th>Tipo</th>
                            <th>Registro</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${usuarios.map(usuario => `
                            <tr>
                                <td>
                                    <div class="user-cell">
                                        <div class="user-avatar-small">
                                            ${usuario.nombre.charAt(0).toUpperCase()}
                                        </div>
                                        <div class="user-info">
                                            <span class="user-name">${usuario.nombre}</span>
                                            <span class="user-email">${usuario.email}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div class="contacto-info">
                                        <div class="contacto-item">
                                            <i class="fas fa-id-card"></i>
                                            <span>${usuario.cedula || 'No registrada'}</span>
                                        </div>
                                        <div class="contacto-item">
                                            <i class="fas fa-phone"></i>
                                            <span>${usuario.telefono || 'No registrado'}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <select class="tipo-select ${usuario.tipo}" data-usuario="${usuario.id}">
                                        <option value="user" ${usuario.tipo === 'user' ? 'selected' : ''}>Usuario</option>
                                        <option value="admin" ${usuario.tipo === 'admin' ? 'selected' : ''}>Administrador</option>
                                    </select>
                                </td>
                                <td>
                                    <div class="fecha-cell">
                                        <span class="fecha">${new Date(usuario.fechaRegistro).toLocaleDateString()}</span>
                                        <span class="tiempo">${this.getTiempoRegistro(usuario.fechaRegistro)}</span>
                                    </div>
                                </td>
                                <td>
                                    <span class="estado-badge active">
                                        <i class="fas fa-check-circle"></i>
                                        Activo
                                    </span>
                                </td>
                                <td>
                                    <div class="action-buttons">
                                        <button class="btn-action edit" onclick="window.app.admin.editarUsuario('${usuario.id}')" title="Editar">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn-action ${usuario.tipo === 'admin' ? 'delete disabled' : 'delete'}" 
                                                onclick="${usuario.tipo === 'admin' ? '' : `window.app.admin.eliminarUsuario('${usuario.id}')`}" 
                                                title="${usuario.tipo === 'admin' ? 'No se puede eliminar admin' : 'Eliminar'}"
                                                ${usuario.tipo === 'admin' ? 'disabled' : ''}>
                                            <i class="fas fa-trash"></i>
                                        </button>
                                        <button class="btn-action view" onclick="window.app.admin.verUsuario('${usuario.id}')" title="Ver detalles">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== REPORTES =====
    generarChartDeportes(reservas) {
        const deportesCount = {};
        reservas.forEach(reserva => {
            deportesCount[reserva.deporte] = (deportesCount[reserva.deporte] || 0) + 1;
        });

        const total = Object.values(deportesCount).reduce((a, b) => a + b, 0);
        
        return Object.entries(deportesCount).map(([deporte, count]) => {
            const porcentaje = total > 0 ? (count / total) * 100 : 0;
            return `
                <div class="chart-item">
                    <div class="chart-label">
                        <span class="deporte-name">${this.formatDeporteNombre(deporte)}</span>
                        <span class="deporte-count">${count} (${porcentaje.toFixed(1)}%)</span>
                    </div>
                    <div class="chart-bar">
                        <div class="bar-fill" style="width: ${porcentaje}%"></div>
                    </div>
                </div>
            `;
        }).join('') || '<p class="no-data">No hay datos</p>';
    }

    generarChartIngresos(reservas) {
        // Simular datos mensuales para el ejemplo
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
        const ingresos = meses.map(() => Math.floor(Math.random() * 5000) + 1000);
        
        const maxIngreso = Math.max(...ingresos);
        
        return `
            <div class="ingresos-chart">
                ${meses.map((mes, index) => {
                    const altura = maxIngreso > 0 ? (ingresos[index] / maxIngreso) * 100 : 0;
                    return `
                        <div class="barra-mensual">
                            <div class="barra-valor" style="height: ${altura}%">
                                <span class="tooltip">$${ingresos[index]}</span>
                            </div>
                            <span class="mes-label">${mes}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // ===== FUNCIONES DE UTILIDAD =====
    getDeporteIcon(deporte) {
        const icons = {
            tenis: 'table-tennis',
            natacion: 'swimmer',
            futbol: 'futbol'
        };
        return icons[deporte] || 'question';
    }

    getItemIcon(item) {
        const icons = {
            balones: 'basketball-ball',
            raquetas: 'table-tennis',
            redes: 'volleyball-ball',
            flotadores: 'life-ring',
            gafas: 'swimmer',
            gorros: 'hat-cowboy',
            conos: 'traffic-cone'
        };
        return icons[item] || 'box';
    }

    getEstadoIcon(estado) {
        const icons = {
            pendiente: 'clock',
            confirmada: 'check-circle',
            cancelada: 'times-circle',
            completada: 'flag-checkered'
        };
        return icons[estado] || 'question';
    }

    getInicialesUsuario(usuarioId) {
        const usuario = window.app.auth.users.find(u => u.id === usuarioId);
        return usuario ? usuario.nombre.charAt(0).toUpperCase() : '?';
    }

    formatFecha(fechaStr) {
        const fecha = new Date(fechaStr);
        return fecha.toLocaleDateString('es-ES');
    }

    formatEstado(estado) {
        const estados = {
            pendiente: 'Pendiente',
            confirmada: 'Confirmada',
            cancelada: 'Cancelada',
            completada: 'Completada'
        };
        return estados[estado] || estado;
    }

    getTiempoRegistro(fechaRegistro) {
        const ahora = new Date();
        const registro = new Date(fechaRegistro);
        const diff = ahora - registro;
        const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (dias === 0) return 'Hoy';
        if (dias === 1) return 'Ayer';
        if (dias < 7) return `Hace ${dias} días`;
        if (dias < 30) return `Hace ${Math.floor(dias / 7)} semanas`;
        return `Hace ${Math.floor(dias / 30)} meses`;
    }

    // ===== FUNCIONES DE CALCULO =====
    calcularOcupacion(reservas) {
        // Simular cálculo de ocupación (en una app real sería más complejo)
        const reservasConfirmadas = reservas.filter(r => r.estado === 'confirmada').length;
        const capacidadMaxima = 100; // Capacidad máxima simulada
        return Math.min(100, Math.round((reservasConfirmadas / capacidadMaxima) * 100));
    }

    getReservasHoy(reservas) {
        const hoy = new Date().toDateString();
        return reservas.filter(r => new Date(r.fecha).toDateString() === hoy).length;
    }

    getReservasSemana(reservas) {
        const unaSemanaAtras = new Date();
        unaSemanaAtras.setDate(unaSemanaAtras.getDate() - 7);
        return reservas.filter(r => new Date(r.fecha) >= unaSemanaAtras).length;
    }

    getIngresosMes(reservas) {
        const inicioMes = new Date();
        inicioMes.setDate(1);
        inicioMes.setHours(0, 0, 0, 0);
        
        return reservas
            .filter(r => new Date(r.fecha) >= inicioMes)
            .reduce((total, r) => total + r.total, 0);
    }

    getUsuariosNuevos(usuarios) {
        const inicioMes = new Date();
        inicioMes.setDate(1);
        inicioMes.setHours(0, 0, 0, 0);
        
        return usuarios.filter(u => new Date(u.fechaRegistro) >= inicioMes).length;
    }

    // ===== FUNCIONES DE ACCIÓN =====
    ajustarInventario(deporte, item, cambio) {
        const inventario = window.app.reservas.inventario;
        const nuevaCantidad = Math.max(0, (inventario[deporte][item] || 0) + cambio);
        
        inventario[deporte][item] = nuevaCantidad;
        localStorage.setItem('sportrent_inventario', JSON.stringify(inventario));
        
        this.mostrarMensaje(`Inventario actualizado: ${this.formatItemNombre(item)} - ${nuevaCantidad} unidades`, 'success');
        this.mostrarPanel(); // Recargar panel
    }

    actualizarInventarioInput(deporte, item, valor) {
        const nuevaCantidad = parseInt(valor);
        
        if (isNaN(nuevaCantidad) || nuevaCantidad < 0) {
            this.mostrarMensaje('Por favor ingresa una cantidad válida', 'error');
            return;
        }

        const inventario = window.app.reservas.inventario;
        inventario[deporte][item] = nuevaCantidad;
        localStorage.setItem('sportrent_inventario', JSON.stringify(inventario));
        
        this.mostrarMensaje(`Inventario actualizado: ${this.formatItemNombre(item)} - ${nuevaCantidad} unidades`, 'success');
    }

    filtrarReservas() {
        // Implementación básica de filtrado
        this.mostrarMensaje('Filtros aplicados', 'info');
    }

    // ===== MÉTODOS EXISTENTES MANTENIDOS =====
    actualizarEstadoReserva(reservaId) {
        const select = document.querySelector(`select[data-reserva="${reservaId}"]`);
        const nuevoEstado = select.value;

        const reservas = window.app.reservas.reservas;
        const reserva = reservas.find(r => r.id === reservaId);
        
        if (reserva) {
            reserva.estado = nuevoEstado;
            localStorage.setItem('sportrent_reservas', JSON.stringify(reservas));
            this.mostrarMensaje('Estado de reserva actualizado', 'success');
            this.mostrarPanel(); // Recargar panel
        }
    }

    actualizarTipoUsuario(usuarioId) {
        const select = document.querySelector(`select[data-usuario="${usuarioId}"]`);
        const nuevoTipo = select.value;

        const usuarios = window.app.auth.users;
        const usuario = usuarios.find(u => u.id === usuarioId);
        
        if (usuario) {
            usuario.tipo = nuevoTipo;
            localStorage.setItem('sportrent_users', JSON.stringify(usuarios));
            this.mostrarMensaje('Tipo de usuario actualizado', 'success');
            this.mostrarPanel(); // Recargar panel
        }
    }

    getUsuarioNombre(usuarioId) {
        const usuario = window.app.auth.users.find(u => u.id === usuarioId);
        return usuario ? usuario.nombre : 'Usuario no encontrado';
    }

    calcularIngresos(reservas) {
        return reservas.reduce((total, reserva) => total + reserva.total, 0);
    }

    formatDeporteNombre(deporte) {
        const nombres = {
            tenis: 'Tenis',
            natacion: 'Natación',
            futbol: 'Fútbol'
        };
        return nombres[deporte] || deporte;
    }

    formatItemNombre(item) {
        const nombres = {
            balones: 'Balones',
            raquetas: 'Raquetas',
            redes: 'Redes',
            flotadores: 'Flotadores',
            gafas: 'Gafas',
            gorros: 'Gorros',
            conos: 'Conos'
        };
        return nombres[item] || item;
    }

    mostrarMensaje(mensaje, tipo) {
        if (window.app && window.app.auth) {
            window.app.auth.mostrarMensaje(mensaje, tipo);
        }
    }

    // Métodos placeholder para funcionalidades futuras
    exportarInventario() { this.mostrarMensaje('Exportando inventario...', 'info'); }
    crearUsuario() { this.mostrarMensaje('Creando nuevo usuario...', 'info'); }
    editarReserva() { this.mostrarMensaje('Editando reserva...', 'info'); }
    eliminarReserva() { this.mostrarMensaje('Eliminando reserva...', 'info'); }
    verDetallesReserva() { this.mostrarMensaje('Mostrando detalles...', 'info'); }
    editarUsuario() { this.mostrarMensaje('Editando usuario...', 'info'); }
    eliminarUsuario() { this.mostrarMensaje('Eliminando usuario...', 'info'); }
    verUsuario() { this.mostrarMensaje('Mostrando usuario...', 'info'); }
    generarReporteMensual() { this.mostrarMensaje('Generando reporte...', 'info'); }
    exportarDatos() { this.mostrarMensaje('Exportando datos...', 'info'); }
    generarChartUsuarios() { return '<p class="no-data">Gráfico de usuarios</p>'; }
    generarStatsOcupacion() { return '<p class="no-data">Estadísticas de ocupación</p>'; }
}