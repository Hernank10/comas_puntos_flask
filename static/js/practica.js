// Práctica mejorada con animaciones y feedback
class PracticaManager {
    constructor() {
        this.ejercicioActual = null;
        this.categoriaActual = 'separativa';
        this.intentos = 0;
        this.tiempoInicio = null;
        this.temporizador = null;
        
        this.init();
    }
    
    init() {
        this.cargarEjercicio();
        this.iniciarTemporizador();
        this.configurarEventos();
    }
    
    iniciarTemporizador() {
        this.tiempoInicio = Date.now();
        this.temporizador = setInterval(() => this.actualizarTiempo(), 1000);
    }
    
    actualizarTiempo() {
        const tiempo = Math.floor((Date.now() - this.tiempoInicio) / 1000);
        document.getElementById('tiempo').textContent = `${tiempo}s`;
    }
    
    configurarEventos() {
        document.getElementById('btn-verificar').addEventListener('click', () => this.verificar());
        document.getElementById('btn-nuevo').addEventListener('click', () => this.cargarEjercicio());
        document.getElementById('btn-ayuda').addEventListener('click', () => this.mostrarAyuda());
        
        // Ctrl+Enter para verificar
        document.getElementById('respuesta-usuario').addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.verificar();
            }
        });
    }
    
    async cargarEjercicio() {
        this.mostrarLoading();
        
        try {
            const response = await fetch(`/api/ejercicio/${this.categoriaActual}`);
            const data = await response.json();
            
            if (response.ok) {
                this.ejercicioActual = data;
                this.actualizarUI(data);
                this.ocultarLoading();
                this.reproducirSonido('nuevo');
            }
        } catch (error) {
            this.mostrarError('Error al cargar el ejercicio');
        }
    }
    
    actualizarUI(data) {
        document.getElementById('oracion-base').textContent = data.base;
        document.getElementById('categoria-actual').textContent = 
            categorias[data.categoria].nombre;
        document.getElementById('respuesta-usuario').value = '';
        document.getElementById('resultado').innerHTML = '';
        document.getElementById('explicacion').innerHTML = '';
        
        // Animar entrada
        document.querySelector('.exercise-container').classList.add('animate__animated', 'animate__fadeIn');
        setTimeout(() => {
            document.querySelector('.exercise-container').classList.remove('animate__animated', 'animate__fadeIn');
        }, 500);
    }
    
    async verificar() {
        const respuesta = document.getElementById('respuesta-usuario').value.trim();
        
        if (!respuesta) {
            this.mostrarAdvertencia('Por favor, escribe tu respuesta');
            return;
        }
        
        this.intentos++;
        
        try {
            const response = await fetch('/api/verificar', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    respuesta: respuesta,
                    correcta: this.ejercicioActual.correcta,
                    categoria: this.ejercicioActual.categoria,
                    tiempo: Math.floor((Date.now() - this.tiempoInicio) / 1000)
                })
            });
            
            const data = await response.json();
            
            if (data.correcto) {
                this.mostrarExito(data.mensaje);
                this.reproducirSonido('correcto');
                this.actualizarPuntuacion(data.score);
                
                // Confetti en rachas largas
                if (data.racha && data.racha % 5 === 0) {
                    this.lanzarConfetti();
                }
            } else {
                this.mostrarError(data.mensaje);
                this.reproducirSonido('incorrecto');
                this.actualizarPuntuacion(data.score);
                document.getElementById('explicacion').innerHTML = 
                    `<div class="alert alert-info mt-3">
                        <i class="fas fa-lightbulb me-2"></i>
                        <strong>Explicación:</strong> ${this.ejercicioActual.explicacion}
                    </div>`;
            }
            
        } catch (error) {
            this.mostrarError('Error al verificar la respuesta');
        }
    }
    
    actualizarPuntuacion(score) {
        document.getElementById('correctas').textContent = score.correctas;
        document.getElementById('incorrectas').textContent = score.incorrectas;
        
        const total = score.correctas + score.incorrectas;
        const porcentaje = total > 0 ? Math.round((score.correctas / total) * 100) : 0;
        
        const barra = document.getElementById('barra-progreso');
        barra.style.width = porcentaje + '%';
        barra.textContent = porcentaje + '%';
    }
    
    mostrarLoading() {
        document.querySelector('.exercise-container').innerHTML = `
            <div class="text-center">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
                <p class="mt-2">Cargando ejercicio...</p>
            </div>
        `;
    }
    
    ocultarLoading() {
        // La UI se actualiza en actualizarUI
    }
    
    mostrarExito(mensaje) {
        Swal.fire({
            icon: 'success',
            title: '¡Correcto!',
            text: mensaje,
            timer: 2000,
            showConfirmButton: false
        });
    }
    
    mostrarError(mensaje) {
        Swal.fire({
            icon: 'error',
            title: 'Incorrecto',
            text: mensaje,
            timer: 2000,
            showConfirmButton: false
        });
    }
    
    mostrarAdvertencia(mensaje) {
        Swal.fire({
            icon: 'warning',
            title: 'Atención',
            text: mensaje,
            timer: 2000,
            showConfirmButton: false
        });
    }
    
    mostrarAyuda() {
        Swal.fire({
            title: 'Ayuda',
            html: `
                <p>Escribe la oración con la puntuación correcta.</p>
                <p><strong>Ejemplo:</strong></p>
                <p>Base: "El equipo ganó y los jugadores celebraron"</p>
                <p>Correcta: "El equipo ganó, y los jugadores celebraron"</p>
            `,
            icon: 'info'
        });
    }
    
    reproducirSonido(tipo) {
        // Solo si el usuario ha interactuado
        if (localStorage.getItem('sonidos') === 'true') {
            const audio = new Audio(`/static/sounds/${tipo}.mp3`);
            audio.play().catch(() => {});
        }
    }
    
    lanzarConfetti() {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    }
}

// Inicializar
const practica = new PracticaManager();
