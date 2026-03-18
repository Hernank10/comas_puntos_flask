from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(UserMixin, db.Model):
    """Modelo de usuario con más campos y funcionalidades"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(200), nullable=False)
    first_name = db.Column(db.String(50))
    last_name = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    is_admin = db.Column(db.Boolean, default=False)
    last_login = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relaciones
    scores = db.relationship('Score', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    custom_examples = db.relationship('CustomExample', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    progress = db.relationship('UserProgress', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    achievements = db.relationship('UserAchievement', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    
    @property
    def password(self):
        raise AttributeError('password is not a readable attribute')
    
    @password.setter
    def password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def verify_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def get_full_name(self):
        return f"{self.first_name or ''} {self.last_name or ''}".strip() or self.username
    
    def __repr__(self):
        return f'<User {self.username}>'

class Category(db.Model):
    """Modelo de categorías con más detalles"""
    __tablename__ = 'categories'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False, index=True)
    display_name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(50), unique=True, nullable=False)
    rule = db.Column(db.Text, nullable=False)
    description = db.Column(db.Text, nullable=False)
    icon = db.Column(db.String(50), default='fas fa-tag')
    color = db.Column(db.String(20), default='#3498db')
    difficulty = db.Column(db.Integer, default=1)  # 1-5
    order = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relaciones
    examples = db.relationship('Example', backref='category', lazy='dynamic', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Category {self.display_name}>'

class Example(db.Model):
    """Modelo de ejemplos con más metadatos"""
    __tablename__ = 'examples'
    
    id = db.Column(db.Integer, primary_key=True)
    sentence = db.Column(db.Text, nullable=False)
    base_sentence = db.Column(db.Text, nullable=False)
    explanation = db.Column(db.Text)
    difficulty = db.Column(db.Integer, default=1)  # 1-5
    tags = db.Column(db.String(200))  # Tags separados por comas
    times_used = db.Column(db.Integer, default=0)
    success_rate = db.Column(db.Float, default=0.0)
    is_default = db.Column(db.Boolean, default=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=False)
    
    def __repr__(self):
        return f'<Example {self.id}>'

class CustomExample(db.Model):
    """Modelo de ejemplos personalizados con validación"""
    __tablename__ = 'custom_examples'
    
    id = db.Column(db.Integer, primary_key=True)
    sentence = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    is_approved = db.Column(db.Boolean, default=False)  # Para moderación
    approved_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    approved_at = db.Column(db.DateTime)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<CustomExample {self.id}>'

class Score(db.Model):
    """Modelo de puntuación con estadísticas detalladas"""
    __tablename__ = 'scores'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    correct = db.Column(db.Integer, default=0)
    incorrect = db.Column(db.Integer, default=0)
    streak = db.Column(db.Integer, default=0)  # Racha actual
    best_streak = db.Column(db.Integer, default=0)  # Mejor racha
    total_time = db.Column(db.Integer, default=0)  # Tiempo total en segundos
    last_practiced = db.Column(db.DateTime, default=datetime.utcnow)
    
    @property
    def total_attempts(self):
        return self.correct + self.incorrect
    
    @property
    def success_percentage(self):
        if self.total_attempts == 0:
            return 0
        return (self.correct / self.total_attempts) * 100
    
    def __repr__(self):
        return f'<Score user:{self.user_id} cat:{self.category}>'

class UserProgress(db.Model):
    """Seguimiento detallado del progreso del usuario"""
    __tablename__ = 'user_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    exercise_id = db.Column(db.Integer, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    attempts = db.Column(db.Integer, default=0)
    time_spent = db.Column(db.Integer, default=0)  # segundos
    last_attempt = db.Column(db.DateTime, default=datetime.utcnow)
    first_seen = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        db.UniqueConstraint('user_id', 'exercise_id', name='unique_user_exercise'),
    )

class Achievement(db.Model):
    """Logros que los usuarios pueden desbloquear"""
    __tablename__ = 'achievements'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    icon = db.Column(db.String(50), default='fas fa-trophy')
    requirement_type = db.Column(db.String(50))  # 'correct', 'streak', 'exercises'
    requirement_value = db.Column(db.Integer)
    points = db.Column(db.Integer, default=10)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Achievement {self.name}>'

class UserAchievement(db.Model):
    """Relación usuarios-logros"""
    __tablename__ = 'user_achievements'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    achievement_id = db.Column(db.Integer, db.ForeignKey('achievements.id'), nullable=False)
    earned_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        db.UniqueConstraint('user_id', 'achievement_id', name='unique_user_achievement'),
    )

class Feedback(db.Model):
    """Feedback de usuarios"""
    __tablename__ = 'feedback'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Integer)  # 1-5
    is_resolved = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Feedback {self.id}>'

# Funciones helper para consultas comunes
class UserStats:
    @staticmethod
    def get_user_rank(user_id):
        """Obtener el ranking del usuario basado en puntos"""
        users = db.session.query(
            User.id,
            (db.func.coalesce(db.func.sum(Score.correct), 0) - 
             db.func.coalesce(db.func.sum(Score.incorrect), 0)).label('score')
        ).outerjoin(Score).group_by(User.id).order_by(db.desc('score')).all()
        
        for idx, (uid, _) in enumerate(users, 1):
            if uid == user_id:
                return idx
        return None
    
    @staticmethod
    def get_category_strengths(user_id):
        """Obtener fortalezas por categoría"""
        scores = Score.query.filter_by(user_id=user_id).all()
        strengths = {}
        for score in scores:
            if score.total_attempts >= 10:  # Mínimo de intentos
                strengths[score.category] = score.success_percentage
        return strengths
