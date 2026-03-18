// Clase mejorada para manejar ejercicios de organización
class OrganizarManager {
    constructor() {
        this.ejercicioActual = null;
        this.categoriaActual = 'separativa';
        this.draggedItem = null;
        this.dragOffset = { x: 0, y: 0 };
        this.tiempoInicio = Date.now();
        this.intentos = 0;
        this.aciertosConsecutivos = 0;
        
        // Elementos DOM
        this.partesDisponibles = document.getElementById('partes-disponibles');
        this.zonaDestino = document.getElementById('zona-destino');
        this.categoriaSpan = document.getElementById('categoria-organizar');
        this.btnVerificar = document.getElementById('btn-verificar-orden');
        this.btnReiniciar = document.getElementById('btn-reiniciar');
        this.btnPista = document.getElementById('btn-pista');
        this.resultadoDiv = document.getElementById('resultado-organizar');
        this.temporizadorSpan = document.getElementById('temporizador');
        
        this.colores = {
            'separativa': '#3498db',
            'eliptica': '#2ecc71',
            'vocativa': '#f39c12',
            'enlace': '#9b59b6',
            'puntocoma': '#e74c3c'
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.cargarEjercicio();
        this.iniciarTemporizador();
        this.initDragAndDrop();
        this.initKeyboardControls();
        this.loadFromStorage();
    }
    
    setupEventListeners() {
        this.btnVerificar?.addEventListener('click', () => this.verificarOrden());
        this.btnReiniciar?.addEventListener('click', () => this.reiniciar());
        this.btnPista?.addEventListener('click', () => this.mostrarPista());
        
        document.querySelectorAll('input[name="categoria-organizar"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.categoriaActual = e.target.value;
                this.cargarEjercicio();
            });
        });
        
        // Drag and drop events
        this.zonaDestino?.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.zonaDestino?.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.zonaDestino?.addEventListener('drop', (e) => this.handleDrop(e));
    }
    
    initKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch(e.key) {
                case 'Enter':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        this.verificarOrden();
                    }
                    break;
                case 'r':
                case 'R':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        this.reiniciar();
                    }
                    break;
                case 'h':
                case 'H':
                    e.preventDefault();
                    this.mostrarPista();
                    break;
            }
        });
    }
    
    initDragAndDrop() {
        // Prevenir drag por defecto en imágenes
        document.querySelectorAll('img').forEach(img => {
            img.draggable = false;
        });
    }
    
    iniciarTemporizador() {
        this.tiempoInicio = Date.now();
        setInterval(() => {
            if (this.ejercicioActual) {
                const tiempo = Math.floor((Date.now() - this.tiempoInicio) / 1000);
                const minutos = Math.floor(tiempo / 60);
                const segundos = tiempo % 60;
                if (this.temporizadorSpan) {
                    this.temporizadorSpan.textContent = `${minutos}:${segundos.toString().padStart(2, '0')}`;
                }
            }
        }, 1000);
    }
    
    async cargarEjercicio() {
        this.mostrarLoading();
        
        try {
            const response = await fetch(`/api/organizar/${this.categoriaActual}`);
            const data = await response.json();
            
            if (response.ok) {
                this.ejercicioActual = data;
                this.actualizarUI(data);
                this.ocultarLoading();
            }
        } catch (error) {
            this.mostrarError('Error al cargar el ejercicio');
        }
    }
    
    actualizarUI(data) {
        // Actualizar categoría
        this.categoriaSpan.textContent = data.categoria;
        this.categoriaSpan.style.backgroundColor = this.colores[this.categoriaActual] || '#3498db';
        
        // Crear partes arrastrables
        this.partesDisponibles.innerHTML = '';
        data.partes.forEach((parte, index) => {
            const elemento = this.crearElementoArrastrable(parte, index);
            this.partesDisponibles.appendChild(elemento);
        });
        
        // Limpiar zona de destino
        this.zonaDestino.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-arrow-down fa-2x mb-2"></i>
                <p>Arrastra las partes aquí</p>
            </div>
        `;
        
        // Limpiar resultado
        this.resultadoDiv.innerHTML = '';
        
        // Reiniciar contadores
        this.intentos = 0;
        this.tiempoInicio = Date.now();
    }
    
    crearElementoArrastrable(texto, index) {
        const div = document.createElement('div');
        div.className = 'parte-arrastrable card card-body py-2 px-3 m-1';
        div.textContent = texto;
        div.draggable = true;
        div.dataset.parte = texto;
        div.dataset.index = index;
        div.style.backgroundColor = this.colores[this.categoriaActual] || '#3498db';
        div.style.color = 'white';
        div.style.cursor = 'move';
        div.style.userSelect = 'none';
        div.style.display = 'inline-block';
        
        div.addEventListener('dragstart', (e) => this.handleDragStart(e, div));
        div.addEventListener('dragend', () => this.handleDragEnd(div));
        div.addEventListener('drag', (e) => this.handleDrag(e, div));
        
        // Touch events para móvil
        div.addEventListener('touchstart', (e) => this.handleTouchStart(e, div));
        div.addEventListener('touchmove', (e) => this.handleTouchMove(e, div));
        div.addEventListener('touchend', (e) => this.handleTouchEnd(e, div));
        
        return div;
    }
    
    handleDragStart(e, element) {
        this.draggedItem = element;
        this.dragOffset.x = e.offsetX;
        this.dragOffset.y = e.offsetY;
        
        element.classList.add('dragging');
        e.dataTransfer.setData('text/plain', element.dataset.parte);
        e.dataTransfer.effectAllowed = 'move';
        
        // Efecto visual
        element.style.opacity = '0.5';
    }
    
    handleDrag(e, element) {
        // Actualizar posición durante el drag si es necesario
    }
    
    handleDragEnd(element) {
        element.classList.remove('dragging');
        element.style.opacity = '1';
        this.draggedItem = null;
    }
    
    handleTouchStart(e, element) {
        e.preventDefault();
        const touch = e.touches[0];
        this.draggedItem = element;
        this.dragOffset.x = touch.clientX - element.offsetLeft;
        this.dragOffset.y = touch.clientY - element.offsetTop;
        
        element.classList.add('dragging');
        element.style.opacity = '0.5';
        element.style.position = 'fixed';
        element.style.zIndex = '1000';
    }
    
    handleTouchMove(e, element) {
        e.preventDefault();
        if (!this.draggedItem) return;
        
        const touch = e.touches[0];
        element.style.left = (touch.clientX - this.dragOffset.x) + 'px';
        element.style.top = (touch.clientY - this.dragOffset.y) + 'px';
    }
    
    handleTouchEnd(e, element) {
        e.preventDefault();
        
        // Restaurar estilos
        element.classList.remove('dragging');
        element.style.opacity = '1';
        element.style.position = '';
        element.style.left = '';
        element.style.top = '';
        element.style.zIndex = '';
        
        // Verificar si se soltó en la zona de destino
        const touch = e.changedTouches[0];
        const dropZoneRect = this.zonaDestino.getBoundingClientRect();
        
        if (touch.clientX >= dropZoneRect.left && 
            touch.clientX <= dropZoneRect.right &&
            touch.clientY >= dropZoneRect.top && 
            touch.clientY <= dropZoneRect.bottom) {
            this.soltarEnZona(element);
        }
        
        this.draggedItem = null;
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
        e.dataTransfer.dropEffect = 'move';
    }
    
    handleDragLeave(e) {
        e.currentTarget.classList.remove('drag-over');
    }
    
    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        if (this.draggedItem) {
            this.soltarEnZona(this.draggedItem);
        }
    }
    
    soltarEnZona(elemento) {
        if (!elemento) return;
        
        // Eliminar placeholder si existe
        if (this.zonaDestino.children.length === 1 && 
            this.zonaDestino.children[0].tagName === 'DIV' &&
            this.zonaDestino.children[0].classList.contains('text-center')) {
            this.zonaDestino.innerHTML = '';
        }
        
        // Crear elemento en zona de destino
        const elementoColocado = this.crearElementoColocado(elemento.textContent);
        this.zonaDestino.appendChild(elementoColocado);
        
        // Eliminar elemento original
        elemento.remove();
        this.draggedItem = null;
        
        // Efecto visual
        this.zonaDestino.classList.add('animate__animated', 'animate__pulse');
        setTimeout(() => {
            this.zonaDestino.classList.remove('animate__animated', 'animate__pulse');
        }, 500);
    }
    
    crearElementoColocado(texto) {
        const contenedor = document.createElement('div');
        contenedor.className = 'parte-colocada d-inline-flex align-items-center m-1';
        contenedor.style.backgroundColor = '#2ecc71';
        contenedor.style.color = 'white';
        contenedor.style.padding = '8px 12px';
        contenedor.style.borderRadius = '5px';
        
        const span = document.createElement('span');
        span.textContent = texto;
        
        const btnRemover = document.createElement('button');
        btnRemover.className = 'btn-remover btn btn-sm btn-link text-white ms-2 p-0';
        btnRemover.innerHTML = '<i class="fas fa-times"></i>';
        btnRemover.style.textDecoration = 'none';
        btnRemover.onclick = () => this.removerParte(contenedor, texto);
        
        contenedor.appendChild(span);
        contenedor.appendChild(btnRemover);
        
        return contenedor;
    }
    
    removerParte(elemento, texto) {
        elemento.remove();
        
        // Si zona de destino queda vacía, restaurar placeholder
        if (this.zonaDestino.children.length === 0) {
            this.zonaDestino.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-arrow-down fa-2x mb-2"></i>
                    <p>Arrastra las partes aquí</p>
                </div>
            `;
        }
        
        // Devolver parte a disponibles
        const nuevoElemento = this.crearElementoArrastrable(
            texto, 
            this.ejercicioActual.partes.indexOf(texto)
        );
        this.partesDisponibles.appendChild(nuevoElemento);
    }
    
    async verificarOrden() {
        const orden = Array.from(this.zonaDestino.querySelectorAll('.parte-colocada span'))
            .map(span => span.textContent);
        
        if (orden.length === 0) {
            this.mostrarAdvertencia('Coloca las partes en el área de destino');
            return;
        }
        
        this.intentos++;
        
        try {
            const response = await fetch('/api/organizar/verificar', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    orden: orden,
                    correcta: this.ejercicioActual.correcta,
                    categoria: this.categoriaActual,
                    tiempo: Math.floor((Date.now() - this.tiempoInicio) / 1000)
                })
            });
            
            const data = await response.json();
            
            if (data.correcto) {
                this.aciertosConsecutivos++;
                this.mostrarExito('¡Orden correcto!', this.aciertosConsecutivos);
                this.lanzarConfettiSiAplica();
                
                // Actualizar puntuación si hay callback
                if (typeof actualizarPuntuacion === 'function') {
                    actualizarPuntuacion();
                }
                
                // Cargar siguiente ejercicio
                setTimeout(() => this.cargarEjercicio(), 2000);
            } else {
                this.aciertosConsecutivos = 0;
                this.mostrarError('Orden incorrecto', data.correcta);
            }
            
        } catch (error) {
            this.mostrarError('Error al verificar la organización');
        }
    }
    
    mostrarPista() {
        if (!this.ejercicioActual) return;
        
        // Mostrar la primera parte de la oración correcta
        const primeraParte = this.ejercicioActual.correcta.split(/[,;]/)[0];
        
        Swal.fire({
            title: 'Pista',
            html: `
                <p>La oración comienza con:</p>
                <div class="alert alert-info">
                    <strong>${primeraParte}</strong>
                </div>
            `,
            icon: 'info',
            confirmButtonText: 'Entendido'
        });
    }
    
    reiniciar() {
        Swal.fire({
            title: '¿Reiniciar ejercicio?',
            text: 'Perderás el progreso actual',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, reiniciar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                this.cargarEjercicio();
            }
        });
    }
    
    mostrarLoading() {
        this.partesDisponibles.innerHTML = `
            <div class="text-center w-100 py-4">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
                <p class="mt-2">Cargando ejercicio...</p>
            </div>
        `;
    }
    
    ocultarLoading() {
        // Ya se actualiza en actualizarUI
    }
    
    mostrarExito(mensaje, racha) {
        Swal.fire({
            icon: 'success',
            title: '¡Correcto!',
            html: `
                <p>${mensaje}</p>
                ${racha > 1 ? `<p class="text-success">🔥 Racha de ${racha} aciertos!</p>` : ''}
            `,
            timer: 1500,
            showConfirmButton: false
        });
        
        // Feedback visual en la zona de destino
        this.zonaDestino.classList.add('border-success', 'bg-success', 'bg-opacity-10');
        setTimeout(() => {
            this.zonaDestino.classList.remove('border-success', 'bg-success', 'bg-opacity-10');
        }, 1000);
    }
    
    mostrarError(mensaje, correcta) {
        Swal.fire({
            icon: 'error',
            title: 'Incorrecto',
            html: `
                <p>${mensaje}</p>
                <div class="alert alert-danger mt-3">
                    <strong>Orden correcto:</strong><br>
                    ${correcta}
                </div>
            `,
            confirmButtonText: 'Intentar de nuevo'
        });
        
        // Feedback visual
        this.zonaDestino.classList.add('border-danger', 'bg-danger', 'bg-opacity-10');
        setTimeout(() => {
            this.zonaDestino.classList.remove('border-danger', 'bg-danger', 'bg-opacity-10');
        }, 1000);
    }
    
    mostrarAdvertencia(mensaje) {
        Swal.fire({
            icon: 'warning',
            title: 'Atención',
            text: mensaje,
            timer: 1500,
            showConfirmButton: false
        });
    }
    
    lanzarConfettiSiAplica() {
        if (this.aciertosConsecutivos >= 3 && this.aciertosConsecutivos % 3 === 0) {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    }
    
    loadFromStorage() {
        // Cargar preferencias guardadas
        const savedCategory = localStorage.getItem('organizar_categoria');
        if (savedCategory) {
            this.categoriaActual = savedCategory;
            const radio = document.querySelector(`input[value="${savedCategory}"]`);
            if (radio) radio.checked = true;
        }
    }
    
    savePreference() {
        localStorage.setItem('organizar_categoria', this.categoriaActual);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.organizarManager = new OrganizarManager();
});
