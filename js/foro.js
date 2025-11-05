// Gestor del Foro de Reseñas
class ForoManager {
    constructor() {
        this.reseñas = JSON.parse(localStorage.getItem('sportrent_resenas')) || [];
        this.init();
    }

    init() {
        this.setupReseñaForm();
        this.cargarReseñas();
    }

    setupReseñaForm() {
        const form = document.getElementById('reseñaForm');
        const stars = document.querySelectorAll('.stars i');

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.agregarReseña(e.target);
            });
        }

        // Configurar estrellas de rating
        if (stars) {
            stars.forEach(star => {
                star.addEventListener('click', () => {
                    const rating = parseInt(star.dataset.rating);
                    this.setRating(stars, rating);
                });
            });
        }
    }

    setRating(stars, rating) {
        stars.forEach((star, index) => {
            if (index < rating) {
                star.className = 'fas fa-star active';
            } else {
                star.className = 'far fa-star';
            }
            star.dataset.currentRating = rating;
        });
    }

    agregarReseña(form) {
        if (!window.app.currentUser) {
            alert('Debes iniciar sesión para publicar una reseña');
            window.app.auth.mostrarModal();
            return;
        }

        const titulo = form.querySelector('input[type="text"]').value;
        const contenido = form.querySelector('textarea').value;
        const stars = document.querySelectorAll('.stars i');
        const rating = parseInt(stars[0]?.dataset.currentRating) || 0;

        if (rating === 0) {
            alert('Por favor selecciona una calificación');
            return;
        }

        const nuevaReseña = {
            id: this.generateId(),
            usuarioId: window.app.currentUser.id,
            usuarioNombre: window.app.currentUser.nombre,
            titulo,
            contenido,
            rating,
            fecha: new Date().toISOString(),
            deporte: 'general' // Podría extenderse para reseñas específicas por deporte
        };

        this.reseñas.unshift(nuevaReseña); // Agregar al inicio
        localStorage.setItem('sportrent_resenas', JSON.stringify(this.reseñas));

        form.reset();
        this.resetRating();
        this.cargarReseñas();
        this.mostrarMensaje('Reseña publicada exitosamente', 'success');
    }

    resetRating() {
        const stars = document.querySelectorAll('.stars i');
        stars.forEach(star => {
            star.className = 'far fa-star';
            delete star.dataset.currentRating;
        });
    }

    cargarReseñas() {
        const reseñasList = document.getElementById('reseñasList');
        if (!reseñasList) return;

        if (this.reseñas.length === 0) {
            reseñasList.innerHTML = '<p class="text-center">No hay reseñas todavía. ¡Sé el primero en comentar!</p>';
            return;
        }

        let reseñasHTML = '';

        this.reseñas.forEach(reseña => {
            const fecha = new Date(reseña.fecha).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            const starsHTML = this.generarStarsHTML(reseña.rating);

            reseñasHTML += `
                <div class="reseña-item fade-in">
                    <div class="reseña-header">
                        <div class="reseña-usuario">${reseña.usuarioNombre}</div>
                        <div class="reseña-fecha">${fecha}</div>
                    </div>
                    <div class="reseña-rating">
                        ${starsHTML}
                    </div>
                    <div class="reseña-titulo">${reseña.titulo}</div>
                    <div class="reseña-contenido">${reseña.contenido}</div>
                </div>
            `;
        });

        reseñasList.innerHTML = reseñasHTML;
    }

    generarStarsHTML(rating) {
        let starsHTML = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                starsHTML += '<i class="fas fa-star active"></i>';
            } else {
                starsHTML += '<i class="far fa-star"></i>';
            }
        }
        return starsHTML;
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