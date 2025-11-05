// Gestor de Autenticación
class AuthManager {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('sportrent_users')) || [];
        this.currentUser = null;
        this.init();
    }

    init() {
        // Configurar formularios de autenticación
        this.setupAuthForms();
        
        // Verificar si hay usuario logueado
        const savedUser = localStorage.getItem('sportrent_current_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
        }
    }

    setupAuthForms() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin(e.target);
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister(e.target);
            });
        }
    }

    handleLogin(form) {
        const email = form.querySelector('input[type="email"]').value;
        const password = form.querySelector('input[type="password"]').value;

        const user = this.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem('sportrent_current_user', JSON.stringify(user));
            this.mostrarMensaje('¡Bienvenido!', 'success');
            this.cerrarModal();
            window.app.checkAuthStatus();
        } else {
            this.mostrarMensaje('Credenciales incorrectas', 'error');
        }
    }

    handleRegister(form) {
        const nombre = form.querySelector('input[type="text"]').value;
        const cedula = form.querySelectorAll('input[type="text"]')[1].value;
        const telefono = form.querySelector('input[type="tel"]').value;
        const email = form.querySelector('input[type="email"]').value;
        const password = form.querySelector('input[type="password"]').value;
        const tipo = form.querySelector('#userType').value;

        // Verificar si el usuario ya existe
        if (this.users.find(u => u.email === email)) {
            this.mostrarMensaje('El usuario ya existe', 'error');
            return;
        }

        const newUser = {
            id: this.generateId(),
            nombre,
            cedula,
            telefono,
            email,
            password,
            tipo,
            fechaRegistro: new Date().toISOString()
        };

        this.users.push(newUser);
        localStorage.setItem('sportrent_users', JSON.stringify(this.users));

        this.mostrarMensaje('¡Registro exitoso! Ahora puedes iniciar sesión', 'success');
        form.reset();
        
        // Cambiar a pestaña de login
        window.app.switchAuthTab('login');
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('sportrent_current_user');
        this.mostrarMensaje('Sesión cerrada', 'info');
        window.app.checkAuthStatus();
    }

    getCurrentUser() {
        return this.currentUser;
    }

    mostrarModal() {
        const modal = document.getElementById('authModal');
        if (modal) {
            modal.style.display = 'block';
        }
    }

    cerrarModal() {
        const modal = document.getElementById('authModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    mostrarMensaje(mensaje, tipo) {
        // Crear elemento de mensaje
        const mensajeElement = document.createElement('div');
        mensajeElement.className = `mensaje mensaje-${tipo}`;
        mensajeElement.textContent = mensaje;
        mensajeElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 2rem;
            background: ${tipo === 'success' ? '#28a745' : tipo === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            border-radius: 5px;
            z-index: 3000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(mensajeElement);

        // Remover después de 3 segundos
        setTimeout(() => {
            mensajeElement.remove();
        }, 3000);
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}