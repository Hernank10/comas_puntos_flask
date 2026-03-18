// Clase mejorada para manejar flashcards
class FlashcardManager {
    constructor(flashcards) {
        this.flashcards = flashcards;
        this.filteredCards = [...flashcards];
        this.currentIndex = 0;
        this.flipped = false;
        this.studyMode = 'normal'; // 'normal', 'spaced', 'quiz'
        this.masteredCards = new Set();
        this.reviewCards = new Set();
        this.sessionStats = {
            reviewed: 0,
            mastered: 0,
            startTime: Date.now()
        };
        
        // Elementos DOM
        this.flashcard = document.getElementById('current-flashcard');
        this.cardCategory = document.getElementById('card-category');
        this.backCategory = document.getElementById('back-category');
        this.cardQuestion = document.getElementById('card-question');
        this.cardAnswer = document.getElementById('card-answer');
        this.cardExample = document.getElementById('card-example');
        this.cardCounter = document.getElementById('card-counter');
        this.prevBtn = document.getElementById('prev-card');
        this.nextBtn = document.getElementById('next-card');
        this.shuffleBtn = document.getElementById('shuffle-cards');
        this.masterBtn = document.getElementById('mark-mastered');
        this.reviewBtn = document.getElementById('mark-review');
        this.progressBar = document.getElementById('progress-bar-flashcards');
        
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
        this.loadFromStorage();
        this.displayCard();
        this.startStudySession();
        this.initKeyboardControls();
        this.initSwipeControls();
    }
    
    setupEventListeners() {
        // Flip al hacer clic
        this.flashcard.addEventListener('click', () => this.toggleFlip());
        
        // Navegación
        this.prevBtn?.addEventListener('click', () => this.prevCard());
        this.nextBtn?.addEventListener('click', () => this.nextCard());
        this.shuffleBtn?.addEventListener('click', () => this.shuffle());
        
        // Botones de progreso
        this.masterBtn?.addEventListener('click', () => this.markAsMastered());
        this.reviewBtn?.addEventListener('click', () => this.markForReview());
        
        // Filtros
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterByCategory(e));
        });
        
        // Modo de estudio
        document.querySelectorAll('.study-mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setStudyMode(e));
        });
        
        // Botón de reinicio
        document.getElementById('reset-progress')?.addEventListener('click', () => this.resetProgress());
        
        // Botón de estadísticas
        document.getElementById('show-stats')?.addEventListener('click', () => this.showStats());
    }
    
    initKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.prevCard();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextCard();
                    break;
                case ' ':
                case 'Space':
                    e.preventDefault();
                    this.toggleFlip();
                    break;
                case 'm':
                case 'M':
                    this.markAsMastered();
                    break;
                case 'r':
                case 'R':
                    this.markForReview();
                    break;
            }
        });
    }
    
    initSwipeControls() {
        let touchstartX = 0;
        let touchendX = 0;
        
        this.flashcard.addEventListener('touchstart', (e) => {
            touchstartX = e.changedTouches[0].screenX;
        });
        
        this.flashcard.addEventListener('touchend', (e) => {
            touchendX = e.changedTouches[0].screenX;
            this.handleSwipe(touchstartX, touchendX);
        });
    }
    
    handleSwipe(start, end) {
        const threshold = 50;
        if (end < start - threshold) {
            this.nextCard(); // Swipe izquierda
        } else if (end > start + threshold) {
            this.prevCard(); // Swipe derecha
        }
    }
    
    toggleFlip() {
        this.flashcard.classList.toggle('flipped');
        this.flipped = !this.flipped;
        
        // Registrar visualización para spaced repetition
        if (this.flipped && this.studyMode === 'spaced') {
            this.recordView();
        }
    }
    
    displayCard() {
        if (this.filteredCards.length === 0) {
            this.showEmptyState();
            return;
        }
        
        const card = this.filteredCards[this.currentIndex];
        const isMastered = this.masteredCards.has(card.id);
        const needsReview = this.reviewCards.has(card.id);
        
        // Actualizar colores según estado
        const cardColor = isMastered ? '#27ae60' : 
                         needsReview ? '#e67e22' : 
                         this.colores[card.categoria] || '#3498db';
        
        document.querySelector('.flashcard-front').style.backgroundColor = cardColor;
        document.querySelector('.flashcard-back').style.backgroundColor = cardColor;
        
        // Actualizar badges
        this.cardCategory.textContent = card.categoria;
        this.backCategory.textContent = card.categoria;
        
        // Mostrar badges de estado
        const statusBadge = document.getElementById('card-status');
        if (statusBadge) {
            if (isMastered) {
                statusBadge.innerHTML = '<span class="badge bg-success ms-2"><i class="fas fa-check"></i> Dominada</span>';
            } else if (needsReview) {
                statusBadge.innerHTML = '<span class="badge bg-warning ms-2"><i class="fas fa-clock"></i> Revisar</span>';
            } else {
                statusBadge.innerHTML = '';
            }
        }
        
        // Animación de entrada
        this.flashcard.classList.remove('flipped');
        this.flipped = false;
        
        // Mostrar contenido
        this.cardQuestion.innerHTML = this.formatText(card.pregunta);
        this.cardAnswer.innerHTML = this.formatText(card.respuesta);
        this.cardExample.innerHTML = card.ejemplo ? 
            `<i class="fas fa-quote-right me-1"></i>${card.ejemplo}` : '';
        
        // Actualizar contador
        const total = this.filteredCards.length;
        const masteredCount = this.filteredCards.filter(c => this.masteredCards.has(c.id)).length;
        this.cardCounter.innerHTML = `
            <span class="fw-bold">${this.currentIndex + 1}</span>/<span class="text-muted">${total}</span>
            <span class="ms-2 text-success"><i class="fas fa-check-circle"></i> ${masteredCount}</span>
        `;
        
        // Actualizar barra de progreso
        if (this.progressBar) {
            const progress = ((this.currentIndex + 1) / total) * 100;
            this.progressBar.style.width = `${progress}%`;
        }
        
        // Habilitar/deshabilitar botones
        this.prevBtn.disabled = this.currentIndex === 0;
        this.nextBtn.disabled = this.currentIndex === total - 1;
        
        // Guardar progreso
        this.saveProgress();
    }
    
    formatText(text) {
        if (!text) return '';
        return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                   .replace(/\*(.*?)\*/g, '<em>$1</em>')
                   .replace(/`(.*?)`/g, '<code>$1</code>');
    }
    
    showEmptyState() {
        this.flashcard.style.display = 'none';
        document.getElementById('empty-state').style.display = 'block';
    }
    
    prevCard() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.displayCard();
            this.recordNavigation();
        }
    }
    
    nextCard() {
        if (this.currentIndex < this.filteredCards.length - 1) {
            this.currentIndex++;
            this.displayCard();
            this.recordNavigation();
        }
    }
    
    shuffle() {
        this.filteredCards = [...this.filteredCards];
        this.shuffleArray(this.filteredCards);
        this.currentIndex = 0;
        this.displayCard();
        this.showNotification('Tarjetas mezcladas', 'info');
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    filterByCategory(event) {
        const btn = event.currentTarget;
        const categoria = btn.dataset.categoria;
        
        // Actualizar botones activos
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Filtrar
        if (categoria === 'todas') {
            this.filteredCards = [...this.flashcards];
        } else {
            this.filteredCards = this.flashcards.filter(c => c.categoria === categoria);
        }
        
        this.currentIndex = 0;
        this.displayCard();
    }
    
    setStudyMode(event) {
        const mode = event.currentTarget.dataset.mode;
        this.studyMode = mode;
        
        // Actualizar UI
        document.querySelectorAll('.study-mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        // Configurar según modo
        switch(mode) {
            case 'spaced':
                this.loadSpacedRepetition();
                break;
            case 'quiz':
                this.startQuizMode();
                break;
        }
        
        this.showNotification(`Modo: ${mode}`, 'info');
    }
    
    loadSpacedRepetition() {
        // Cargar tarjetas que necesitan repaso
        const now = Date.now();
        this.filteredCards = this.flashcards.filter(card => {
            const lastReview = this.getLastReview(card.id);
            const interval = this.getReviewInterval(card);
            return now - lastReview > interval;
        });
        
        this.currentIndex = 0;
        this.displayCard();
    }
    
    startQuizMode() {
        // Modo quiz: muestra la respuesta y pide la pregunta
        this.filteredCards = [...this.flashcards];
        this.shuffleArray(this.filteredCards);
        this.currentIndex = 0;
        this.quizMode = true;
        this.displayCard();
    }
    
    markAsMastered() {
        const card = this.filteredCards[this.currentIndex];
        if (!card) return;
        
        this.masteredCards.add(card.id);
        this.reviewCards.delete(card.id);
        
        // Actualizar estadísticas
        this.sessionStats.mastered++;
        
        // Mostrar celebración
        this.celebrateMastered();
        
        // Guardar y actualizar
        this.saveProgress();
        this.displayCard();
        
        // Auto-avanzar si está en modo automático
        if (this.studyMode === 'spaced') {
            setTimeout(() => this.nextCard(), 500);
        }
    }
    
    markForReview() {
        const card = this.filteredCards[this.currentIndex];
        if (!card) return;
        
        this.reviewCards.add(card.id);
        this.masteredCards.delete(card.id);
        
        this.saveProgress();
        this.displayCard();
    }
    
    celebrateMastered() {
        // Animación de celebración
        this.flashcard.classList.add('animate__animated', 'animate__tada');
        setTimeout(() => {
            this.flashcard.classList.remove('animate__animated', 'animate__tada');
        }, 500);
        
        // Sonido (opcional)
        if (localStorage.getItem('sonidos') === 'true') {
            const audio = new Audio('/static/sounds/success.mp3');
            audio.play().catch(() => {});
        }
    }
    
    recordView() {
        const card = this.filteredCards[this.currentIndex];
        if (!card) return;
        
        // Registrar vista para spaced repetition
        const views = this.getViews(card.id) || [];
        views.push(Date.now());
        localStorage.setItem(`views_${card.id}`, JSON.stringify(views));
    }
    
    recordNavigation() {
        this.sessionStats.reviewed++;
    }
    
    getLastReview(cardId) {
        const views = JSON.parse(localStorage.getItem(`views_${cardId}`) || '[]');
        return views.length > 0 ? views[views.length - 1] : 0;
    }
    
    getReviewInterval(card) {
        // Intervalo basado en dificultad
        const views = JSON.parse(localStorage.getItem(`views_${card.id}`) || '[]').length;
        
        // Algoritmo de spaced repetition simple
        if (views === 0) return 0; // Inmediato
        if (views === 1) return 24 * 60 * 60 * 1000; // 1 día
        if (views === 2) return 7 * 24 * 60 * 60 * 1000; // 1 semana
        return 30 * 24 * 60 * 60 * 1000; // 1 mes
    }
    
    getViews(cardId) {
        return JSON.parse(localStorage.getItem(`views_${cardId}`) || '[]');
    }
    
    startStudySession() {
        this.sessionStats = {
            reviewed: 0,
            mastered: 0,
            startTime: Date.now()
        };
    }
    
    showStats() {
        const timeElapsed = Math.floor((Date.now() - this.sessionStats.startTime) / 1000);
        const minutes = Math.floor(timeElapsed / 60);
        const seconds = timeElapsed % 60;
        
        Swal.fire({
            title: 'Estadísticas de la sesión',
            html: `
                <div class="text-start">
                    <p><i class="fas fa-clock me-2"></i>Tiempo: ${minutes}:${seconds.toString().padStart(2, '0')}</p>
                    <p><i class="fas fa-eye me-2"></i>Repasadas: ${this.sessionStats.reviewed}</p>
                    <p><i class="fas fa-check-circle me-2 text-success"></i>Dominadas: ${this.sessionStats.mastered}</p>
                    <p><i class="fas fa-tachometer-alt me-2"></i>Velocidad: ${Math.round(this.sessionStats.reviewed / (timeElapsed / 60))}/min</p>
                </div>
            `,
            icon: 'info',
            confirmButtonText: 'Seguir estudiando'
        });
    }
    
    resetProgress() {
        Swal.fire({
            title: '¿Reiniciar progreso?',
            text: 'Esto eliminará todas tus tarjetas dominadas y pendientes de revisión',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, reiniciar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                this.masteredCards.clear();
                this.reviewCards.clear();
                this.saveProgress();
                this.displayCard();
                this.showNotification('Progreso reiniciado', 'success');
            }
        });
    }
    
    saveProgress() {
        localStorage.setItem('flashcard_mastered', JSON.stringify([...this.masteredCards]));
        localStorage.setItem('flashcard_review', JSON.stringify([...this.reviewCards]));
    }
    
    loadFromStorage() {
        try {
            const mastered = JSON.parse(localStorage.getItem('flashcard_mastered') || '[]');
            const review = JSON.parse(localStorage.getItem('flashcard_review') || '[]');
            this.masteredCards = new Set(mastered);
            this.reviewCards = new Set(review);
        } catch (e) {
            console.warn('Error cargando progreso:', e);
        }
    }
    
    showNotification(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type} border-0 position-fixed bottom-0 end-0 m-3`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast, { delay: 2000 });
        bsToast.show();
        
        setTimeout(() => toast.remove(), 2500);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    if (typeof flashcards !== 'undefined') {
        window.flashcardManager = new FlashcardManager(flashcards);
    }
});
