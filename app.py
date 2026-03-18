from flask import Flask, render_template, redirect, url_for, flash, request, jsonify, session
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import random
import json
import os
from functools import wraps

from models import db, User, Category, Example, CustomExample, Score, UserProgress, Achievement, UserAchievement, Feedback

app = Flask(__name__)
app.config['SECRET_KEY'] = 'comas_y_puntos_secret_key_2024_ultra_segura'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///comas_puntos.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=7)
app.config['REMEMBER_COOKIE_DURATION'] = timedelta(days=30)

# Configuración de caché
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0
app.config['TEMPLATES_AUTO_RELOAD'] = True

db.init_app(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
login_manager.login_message = 'Por favor inicia sesión para acceder a esta página.'
login_manager.login_message_category = 'warning'
login_manager.refresh_view = 'login'
login_manager.needs_refresh_message = 'Tu sesión ha expirado. Inicia sesión nuevamente.'
login_manager.needs_refresh_message_category = 'info'

# Decorador para admin
def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin:
            flash('Acceso no autorizado.', 'danger')
            return redirect(url_for('index'))
        return f(*args, **kwargs)
    return decorated_function

# Cargar datos de JSON
def load_json_data():
    data_dir = os.path.join(os.path.dirname(__file__), 'data')
    
    try:
        with open(os.path.join(data_dir, 'ejercicios.json'), 'r', encoding='utf-8') as f:
            ejercicios = json.load(f)
    except FileNotFoundError:
        ejercicios = {}
        print("Error: No se encontró ejercicios.json")
    
    try:
        with open(os.path.join(data_dir, 'flashcards.json'), 'r', encoding='utf-8') as f:
            flashcards = json.load(f)
    except FileNotFoundError:
        flashcards = []
        print("Error: No se encontró flashcards.json")
    
    return ejercicios, flashcards

EJERCICIOS, FLASHCARDS = load_json_data()

# Colores por categoría
COLORES_CATEGORIA = {
    'separativa': '#667eea',
    'eliptica': '#2ecc71',
    'vocativa': '#f39c12',
    'enlace': '#9b59b6',
    'puntocoma': '#e74c3c'
}

# Categorías con información completa
CATEGORIAS = {
    'separativa': {
        'nombre': 'Coma Separativa',
        'descripcion': 'Separa oraciones completas unidas por conjunciones',
        'regla': 'Se usa cuando cada oración tiene su propio verbo y están unidas por "y", "pero", "o"',
        'icono': 'fa-comma',
        'color': '#667eea',
        'dificultad': 1,
        'ejemplos_count': len(EJERCICIOS.get('separativa', []))
    },
    'eliptica': {
        'nombre': 'Coma Elíptica',
        'descripcion': 'Reemplaza un verbo omitido en estructuras paralelas',
        'regla': 'Sustituye al verbo para evitar repeticiones innecesarias',
        'icono': 'fa-ellipsis-h',
        'color': '#2ecc71',
        'dificultad': 2,
        'ejemplos_count': len(EJERCICIOS.get('eliptica', []))
    },
    'vocativa': {
        'nombre': 'Coma Vocativa',
        'descripcion': 'Aísla el llamado directo a una persona',
        'regla': 'Separa el nombre de la persona a quien nos dirigimos',
        'icono': 'fa-at',
        'color': '#f39c12',
        'dificultad': 1,
        'ejemplos_count': len(EJERCICIOS.get('vocativa', []))
    },
    'enlace': {
        'nombre': 'Coma de Enlace',
        'descripcion': 'Después de conectores discursivos',
        'regla': 'Se coloca tras conectores como "sin embargo", "por lo tanto", "además"',
        'icono': 'fa-link',
        'color': '#9b59b6',
        'dificultad': 2,
        'ejemplos_count': len(EJERCICIOS.get('enlace', []))
    },
    'puntocoma': {
        'nombre': 'Punto y Coma',
        'descripcion': 'Pausa intermedia entre coma y punto',
        'regla': 'Separa oraciones relacionadas o elementos complejos en enumeraciones',
        'icono': 'fa-semicolon',
        'color': '#e74c3c',
        'dificultad': 3,
        'ejemplos_count': len(EJERCICIOS.get('puntocoma', []))
    }
}

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Crear tablas y datos iniciales
def init_db():
    with app.app_context():
        db.create_all()
        
        # Crear categorías si no existen
        for key, data in CATEGORIAS.items():
            cat = Category.query.filter_by(name=key).first()
            if not cat:
                cat = Category(
                    name=key,
                    display_name=data['nombre'],
                    slug=key,
                    rule=data['regla'],
                    description=data['descripcion'],
                    icon=data['icono'],
                    color=data['color'],
                    difficulty=data['dificultad'],
                    order=len(CATEGORIAS)
                )
                db.session.add(cat)
        
        # Crear logros si no existen
        logros = [
            {'name': 'Primeros Pasos', 'description': 'Completa 10 ejercicios', 'icon': 'fa-rocket', 'requirement_type': 'exercises', 'requirement_value': 10, 'points': 10},
            {'name': 'Aprendiz Dedicado', 'description': 'Estudia 7 días seguidos', 'icon': 'fa-fire', 'requirement_type': 'streak', 'requirement_value': 7, 'points': 20},
            {'name': 'Maestro de la Separativa', 'description': '20 correctas en coma separativa', 'icon': 'fa-comma', 'requirement_type': 'category', 'requirement_value': 20, 'points': 30},
            {'name': 'Genio de la Elíptica', 'description': '15 correctas en coma elíptica', 'icon': 'fa-ellipsis-h', 'requirement_type': 'category', 'requirement_value': 15, 'points': 30},
            {'name': 'Racha de 30 días', 'description': 'Practica 30 días consecutivos', 'icon': 'fa-calendar-check', 'requirement_type': 'streak', 'requirement_value': 30, 'points': 50},
            {'name': '100 Ejercicios', 'description': 'Completa 100 ejercicios', 'icon': 'fa-trophy', 'requirement_type': 'exercises', 'requirement_value': 100, 'points': 100},
            {'name': 'Precisión Perfecta', 'description': '90% de aciertos en 50 ejercicios', 'icon': 'fa-bullseye', 'requirement_type': 'accuracy', 'requirement_value': 90, 'points': 75},
            {'name': 'Explorador', 'description': 'Prueba todas las categorías', 'icon': 'fa-compass', 'requirement_type': 'categories', 'requirement_value': 5, 'points': 40},
        ]
        
        for logro_data in logros:
            logro = Achievement.query.filter_by(name=logro_data['name']).first()
            if not logro:
                logro = Achievement(**logro_data)
                db.session.add(logro)
        
        db.session.commit()

init_db()

# Rutas principales
@app.route('/')
def index():
    stats = {
        'total_ejercicios': sum(len(ej) for ej in EJERCICIOS.values()),
        'total_flashcards': len(FLASHCARDS),
        'total_categorias': len(CATEGORIAS)
    }
    return render_template('index.html', 
                         categorias=CATEGORIAS,
                         stats=stats,
                         ahora=datetime.now())

@app.route('/teoria')
@login_required
def teoria():
    return render_template('teoria.html', 
                         categorias=CATEGORIAS,
                         colores=COLORES_CATEGORIA)

@app.route('/practica')
@login_required
def practica():
    return render_template('practica.html', 
                         categorias=CATEGORIAS,
                         colores=COLORES_CATEGORIA)

@app.route('/organizar')
@login_required
def organizar():
    return render_template('organizar.html', 
                         categorias=CATEGORIAS,
                         colores=COLORES_CATEGORIA)

@app.route('/flashcards')
@login_required
def flashcards():
    return render_template('flashcards.html', 
                         flashcards=FLASHCARDS,
                         categorias=CATEGORIAS)

@app.route('/ejemplos')
@login_required
def ejemplos():
    user_examples = CustomExample.query.filter_by(user_id=current_user.id).order_by(CustomExample.created_at.desc()).all()
    total_ejercicios = sum(len(ej) for ej in EJERCICIOS.values())
    return render_template('ejemplos.html', 
                         categorias=CATEGORIAS,
                         user_examples=user_examples,
                         total_ejercicios=total_ejercicios,
                         limite=100)

@app.route('/puntuacion')
@login_required
def puntuacion():
    scores = Score.query.filter_by(user_id=current_user.id).all()
    user_achievements = UserAchievement.query.filter_by(user_id=current_user.id).all()
    achieved_ids = [ua.achievement_id for ua in user_achievements]
    all_achievements = Achievement.query.all()
    
    total_correct = sum(s.correct for s in scores)
    total_incorrect = sum(s.incorrect for s in scores)
    total = total_correct + total_incorrect
    porcentaje = round((total_correct / total * 100) if total > 0 else 0, 1)
    
    # Calcular racha
    streak = calculate_streak(current_user.id)
    
    return render_template('puntuacion.html',
                         categorias=CATEGORIAS,
                         colores=COLORES_CATEGORIA,
                         scores=scores,
                         total_correct=total_correct,
                         total_incorrect=total_incorrect,
                         porcentaje=porcentaje,
                         streak=streak,
                         all_achievements=all_achievements,
                         achieved_ids=achieved_ids)

def calculate_streak(user_id):
    """Calcula la racha de días consecutivos de práctica"""
    progress = UserProgress.query.filter_by(user_id=user_id).order_by(UserProgress.last_attempt.desc()).all()
    if not progress:
        return 0
    
    streak = 1
    last_date = progress[0].last_attempt.date()
    
    for p in progress[1:]:
        current_date = p.last_attempt.date()
        if (last_date - current_date).days == 1:
            streak += 1
            last_date = current_date
        else:
            break
    
    return streak

# API para ejercicios
@app.route('/api/ejercicio/<categoria>')
@login_required
def get_ejercicio(categoria):
    if categoria not in EJERCICIOS:
        return jsonify({'error': 'Categoría no válida'}), 404
    
    ejercicios = EJERCICIOS[categoria]
    if not ejercicios:
        return jsonify({'error': 'No hay ejercicios disponibles'}), 404
    
    ejercicio = random.choice(ejercicios)
    
    return jsonify({
        'id': ejercicio['id'],
        'base': ejercicio['base'],
        'correcta': ejercicio['sentence'],
        'explicacion': ejercicio['explicacion'],
        'categoria': categoria
    })

@app.route('/api/verificar', methods=['POST'])
@login_required
def verificar():
    data = request.json
    user_answer = data.get('respuesta', '').strip()
    correct_answer = data.get('correcta', '')
    categoria = data.get('categoria', '')
    tiempo = data.get('tiempo', 0)
    
    # Normalizar respuestas (ignorar espacios extras y mayúsculas)
    user_norm = ' '.join(user_answer.lower().split())
    correct_norm = ' '.join(correct_answer.lower().split())
    es_correcto = user_norm == correct_norm
    
    # Obtener o crear puntuación
    score = Score.query.filter_by(
        user_id=current_user.id,
        category=categoria
    ).first()
    
    if not score:
        score = Score(
            user_id=current_user.id,
            category=categoria
        )
        db.session.add(score)
    
    # Registrar progreso
    ejercicio_id = data.get('ejercicio_id', 0)
    progress = UserProgress.query.filter_by(
        user_id=current_user.id,
        exercise_id=ejercicio_id,
        category=categoria
    ).first()
    
    if not progress:
        progress = UserProgress(
            user_id=current_user.id,
            exercise_id=ejercicio_id,
            category=categoria
        )
        db.session.add(progress)
    
    progress.attempts += 1
    progress.last_attempt = datetime.utcnow()
    if es_correcto:
        progress.completed = True
    
    # Actualizar puntuación
    if es_correcto:
        score.correct += 1
        score.streak += 1
        if score.streak > score.best_streak:
            score.best_streak = score.streak
        mensaje = "✅ ¡Correcto! Bien hecho."
    else:
        score.incorrect += 1
        score.streak = 0
        mensaje = f"❌ Incorrecto. La respuesta correcta es: {correct_answer}"
    
    score.total_time += tiempo
    score.last_practiced = datetime.utcnow()
    
    # Verificar logros
    check_achievements(current_user.id)
    
    db.session.commit()
    
    return jsonify({
        'correcto': es_correcto,
        'mensaje': mensaje,
        'explicacion': data.get('explicacion', ''),
        'score': {
            'correctas': score.correct,
            'incorrectas': score.incorrect,
            'streak': score.streak,
            'total': score.correct + score.incorrect,
            'porcentaje': round((score.correct / (score.correct + score.incorrect) * 100) if (score.correct + score.incorrect) > 0 else 0, 1)
        }
    })

@app.route('/api/organizar/<categoria>')
@login_required
def get_organizar(categoria):
    if categoria not in EJERCICIOS:
        return jsonify({'error': 'Categoría no válida'}), 404
    
    ejercicios = EJERCICIOS[categoria]
    if not ejercicios:
        return jsonify({'error': 'No hay ejercicios disponibles'}), 404
    
    ejercicio = random.choice(ejercicios)
    
    # Dividir en partes (por comas, punto y coma, y espacios)
    partes = []
    buffer = ""
    for char in ejercicio['sentence']:
        buffer += char
        if char in [',', ';']:
            partes.append(buffer.strip())
            buffer = ""
    if buffer:
        partes.append(buffer.strip())
    
    # Si no se pudo dividir, dividir por palabras
    if len(partes) <= 1:
        partes = ejercicio['sentence'].split()
    
    # Mezclar
    partes_mezcladas = random.sample(partes, len(partes))
    
    return jsonify({
        'id': ejercicio['id'],
        'correcta': ejercicio['sentence'],
        'partes': partes_mezcladas,
        'categoria': CATEGORIAS[categoria]['nombre']
    })

@app.route('/api/organizar/verificar', methods=['POST'])
@login_required
def verificar_organizacion():
    data = request.json
    orden_usuario = data.get('orden', [])
    correcta = data.get('correcta', '')
    categoria = data.get('categoria', '')
    
    oracion_usuario = ' '.join(orden_usuario)
    es_correcto = oracion_usuario.strip() == correcta.strip()
    
    # Actualizar puntuación
    score = Score.query.filter_by(
        user_id=current_user.id,
        category=categoria
    ).first()
    
    if not score:
        score = Score(
            user_id=current_user.id,
            category=categoria
        )
        db.session.add(score)
    
    if es_correcto:
        score.correct += 1
        score.streak += 1
        if score.streak > score.best_streak:
            score.best_streak = score.streak
    else:
        score.incorrect += 1
        score.streak = 0
    
    score.last_practiced = datetime.utcnow()
    
    # Verificar logros
    check_achievements(current_user.id)
    
    db.session.commit()
    
    return jsonify({
        'correcto': es_correcto,
        'correcta': correcta
    })

@app.route('/api/flashcard/<int:card_id>')
@login_required
def get_flashcard(card_id):
    for card in FLASHCARDS:
        if card['id'] == card_id:
            return jsonify(card)
    return jsonify({'error': 'Flashcard no encontrada'}), 404

@app.route('/api/flashcards/categoria/<categoria>')
@login_required
def get_flashcards_by_category(categoria):
    if categoria == 'todas':
        return jsonify(FLASHCARDS)
    filtered = [c for c in FLASHCARDS if c['categoria'] == categoria]
    return jsonify(filtered)

@app.route('/api/ejemplos/guardar', methods=['POST'])
@login_required
def guardar_ejemplo():
    data = request.json
    categoria = data.get('categoria')
    oracion = data.get('oracion', '').strip()
    dificultad = data.get('dificultad', 2)
    
    if not categoria:
        return jsonify({'error': 'Selecciona una categoría'}), 400
    
    if not oracion:
        return jsonify({'error': 'La oración no puede estar vacía'}), 400
    
    # Verificar límite (100 por usuario)
    count = CustomExample.query.filter_by(user_id=current_user.id).count()
    if count >= 100:
        return jsonify({'error': 'Has alcanzado el límite de 100 ejemplos'}), 400
    
    # Verificar que la oración tenga puntuación
    if ',' not in oracion and ';' not in oracion:
        return jsonify({'error': 'El ejemplo debe incluir puntuación (coma o punto y coma)'}), 400
    
    ejemplo = CustomExample(
        sentence=oracion,
        category=categoria,
        user_id=current_user.id
    )
    
    db.session.add(ejemplo)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': 'Ejemplo guardado correctamente',
        'count': count + 1
    })

@app.route('/api/ejemplos/<int:ejemplo_id>', methods=['PUT', 'DELETE'])
@login_required
def manage_ejemplo(ejemplo_id):
    ejemplo = CustomExample.query.get_or_404(ejemplo_id)
    
    # Verificar propiedad
    if ejemplo.user_id != current_user.id:
        return jsonify({'error': 'No autorizado'}), 403
    
    if request.method == 'DELETE':
        db.session.delete(ejemplo)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Ejemplo eliminado'})
    
    elif request.method == 'PUT':
        data = request.json
        ejemplo.sentence = data.get('oracion', ejemplo.sentence)
        ejemplo.category = data.get('categoria', ejemplo.category)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Ejemplo actualizado'})

@app.route('/api/estadisticas')
@login_required
def get_estadisticas():
    periodo = request.args.get('periodo', 'semana')
    
    # Definir rango de fechas según período
    ahora = datetime.utcnow()
    if periodo == 'semana':
        inicio = ahora - timedelta(days=7)
    elif periodo == 'mes':
        inicio = ahora - timedelta(days=30)
    elif periodo == 'año':
        inicio = ahora - timedelta(days=365)
    else:
        inicio = datetime(2000, 1, 1)
    
    # Obtener progreso en el período
    progress = UserProgress.query.filter(
        UserProgress.user_id == current_user.id,
        UserProgress.last_attempt >= inicio
    ).all()
    
    # Estadísticas por categoría
    categories = []
    for cat in CATEGORIAS.keys():
        cat_progress = [p for p in progress if p.category == cat]
        total = len(cat_progress)
        completed = len([p for p in cat_progress if p.completed])
        categories.append({
            'name': cat,
            'total': total,
            'completed': completed,
            'percentage': round((completed / total * 100) if total > 0 else 0, 1)
        })
    
    return jsonify({
        'total_ejercicios': len(progress),
        'completados': len([p for p in progress if p.completed]),
        'tiempo_total': sum(p.time_spent for p in progress),
        'categories': categories
    })

@app.route('/api/meta', methods=['POST'])
@login_required
def set_meta():
    data = request.json
    session['meta_ejercicios'] = data.get('exercises', 20)
    session['meta_precision'] = data.get('accuracy', 80)
    return jsonify({'success': True})

def check_achievements(user_id):
    """Verifica y otorga logros automáticamente"""
    user = User.query.get(user_id)
    all_achievements = Achievement.query.all()
    
    for achievement in all_achievements:
        # Verificar si ya lo tiene
        existing = UserAchievement.query.filter_by(
            user_id=user_id,
            achievement_id=achievement.id
        ).first()
        
        if existing:
            continue
        
        # Verificar según tipo
        if achievement.requirement_type == 'exercises':
            total = db.session.query(db.func.sum(Score.correct)).filter_by(user_id=user_id).scalar() or 0
            if total >= achievement.requirement_value:
                award_achievement(user_id, achievement.id)
        
        elif achievement.requirement_type == 'streak':
            streak = calculate_streak(user_id)
            if streak >= achievement.requirement_value:
                award_achievement(user_id, achievement.id)
        
        elif achievement.requirement_type == 'accuracy':
            scores = Score.query.filter_by(user_id=user_id).all()
            total_correct = sum(s.correct for s in scores)
            total_attempts = sum(s.correct + s.incorrect for s in scores)
            if total_attempts >= 50:
                accuracy = (total_correct / total_attempts) * 100
                if accuracy >= achievement.requirement_value:
                    award_achievement(user_id, achievement.id)
        
        elif achievement.requirement_type == 'categories':
            categories_practiced = db.session.query(Score.category).filter_by(user_id=user_id).distinct().count()
            if categories_practiced >= achievement.requirement_value:
                award_achievement(user_id, achievement.id)

def award_achievement(user_id, achievement_id):
    """Otorga un logro a un usuario"""
    ua = UserAchievement(
        user_id=user_id,
        achievement_id=achievement_id
    )
    db.session.add(ua)
    db.session.commit()

# Rutas de autenticación
@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('index'))
    
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        remember = request.form.get('remember') == 'on'
        
        user = User.query.filter(
            (User.username == username) | (User.email == username)
        ).first()
        
        if user and user.verify_password(password):
            login_user(user, remember=remember)
            user.last_login = datetime.utcnow()
            db.session.commit()
            
            next_page = request.args.get('next')
            if next_page and next_page.startswith('/'):
                return redirect(next_page)
            return redirect(url_for('index'))
        else:
            flash('Usuario o contraseña incorrectos', 'danger')
    
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('index'))
    
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        
        # Validaciones
        if User.query.filter_by(username=username).first():
            flash('El nombre de usuario ya está en uso', 'danger')
            return redirect(url_for('register'))
        
        if User.query.filter_by(email=email).first():
            flash('El email ya está registrado', 'danger')
            return redirect(url_for('register'))
        
        if len(password) < 8:
            flash('La contraseña debe tener al menos 8 caracteres', 'danger')
            return redirect(url_for('register'))
        
        user = User(
            username=username,
            email=email,
            password=password
        )
        
        db.session.add(user)
        db.session.commit()
        
        flash('Registro exitoso. Por favor inicia sesión.', 'success')
        return redirect(url_for('login'))
    
    return render_template('register.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    flash('Has cerrado sesión correctamente', 'info')
    return redirect(url_for('index'))

# Rutas de perfil
@app.route('/perfil')
@login_required
def perfil():
    scores = Score.query.filter_by(user_id=current_user.id).all()
    achievements = UserAchievement.query.filter_by(user_id=current_user.id).all()
    examples_count = CustomExample.query.filter_by(user_id=current_user.id).count()
    
    return render_template('perfil.html',
                         user=current_user,
                         scores=scores,
                         achievements=achievements,
                         examples_count=examples_count)

@app.route('/perfil/actualizar', methods=['POST'])
@login_required
def actualizar_perfil():
    data = request.json
    user = current_user
    
    if 'first_name' in data:
        user.first_name = data['first_name']
    if 'last_name' in data:
        user.last_name = data['last_name']
    
    db.session.commit()
    return jsonify({'success': True})

@app.route('/perfil/cambiar_password', methods=['POST'])
@login_required
def cambiar_password():
    data = request.json
    current = data.get('current_password')
    new = data.get('new_password')
    
    if not current_user.verify_password(current):
        return jsonify({'error': 'Contraseña actual incorrecta'}), 400
    
    if len(new) < 8:
        return jsonify({'error': 'La nueva contraseña debe tener al menos 8 caracteres'}), 400
    
    current_user.password = new
    db.session.commit()
    
    return jsonify({'success': True})

# Ruta de feedback
@app.route('/api/feedback', methods=['POST'])
@login_required
def send_feedback():
    data = request.json
    feedback = Feedback(
        user_id=current_user.id,
        message=data.get('message'),
        rating=data.get('rating')
    )
    db.session.add(feedback)
    db.session.commit()
    
    return jsonify({'success': True})

# Ruta de búsqueda
@app.route('/api/buscar')
@login_required
def buscar():
    query = request.args.get('q', '').lower()
    resultados = []
    
    # Buscar en ejercicios
    for categoria, ejercicios in EJERCICIOS.items():
        for ej in ejercicios:
            if query in ej['sentence'].lower() or query in ej['explicacion'].lower():
                resultados.append({
                    'tipo': 'ejercicio',
                    'categoria': categoria,
                    'texto': ej['sentence'],
                    'explicacion': ej['explicacion'][:100] + '...'
                })
    
    # Buscar en flashcards
    for card in FLASHCARDS:
        if query in card['pregunta'].lower() or query in card['respuesta'].lower():
            resultados.append({
                'tipo': 'flashcard',
                'categoria': card['categoria'],
                'pregunta': card['pregunta'],
                'respuesta': card['respuesta'][:100] + '...'
            })
    
    return jsonify(resultados[:10])  # Límite de 10 resultados

# Manejo de errores
@app.errorhandler(404)
def not_found_error(error):
    return render_template('errors/404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return render_template('errors/500.html'), 500

@app.errorhandler(403)
def forbidden_error(error):
    return render_template('errors/403.html'), 403

# Context processor para variables globales
@app.context_processor
def utility_processor():
    return {
        'ahora': datetime.now(),
        'app_name': 'Comas y Puntos',
        'app_version': '2.0.0',
        'colores_categoria': COLORES_CATEGORIA
    }

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
