# 📚 Comas y Puntos - Practicador de Sintaxis Española

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-2.3+-green.svg)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![GitHub](https://img.shields.io/badge/GitHub-Repository-orange.svg)

<div align="center">
  <img src="https://via.placeholder.com/800x400/2c3e50/ffffff?text=Comas+y+Puntos" alt="Comas y Puntos Banner" width="800"/>
  
  ### 🎯 Domina el arte de la puntuación en español
  
  [🌐 Ver Demo](https://github.com/Hernank10/comas_puntos_flask) • 
  [📖 Documentación](#) • 
  [🐛 Reportar Error](https://github.com/Hernank10/comas_puntos_flask/issues)
</div>

---

## 📋 Tabla de Contenidos
- [✨ Características](#-características)
- [📁 Estructura del Proyecto](#-estructura-del-proyecto)
- [🚀 Instalación](#-instalación)
- [🎮 Cómo Usar](#-cómo-usar)
- [📚 Categorías Gramaticales](#-categorías-gramaticales)
- [🏆 Sistema de Logros](#-sistema-de-logros)
- [📊 Estadísticas](#-estadísticas)
- [🛠️ Tecnologías](#️-tecnologías)
- [🤝 Contribuir](#-contribuir)
- [📝 Licencia](#-licencia)
- [📧 Contacto](#-contacto)

---

## ✨ Características

### 🎯 Para Estudiantes
- ✅ **100 ejercicios interactivos** distribuidos en 5 categorías gramaticales
- ✅ **50 flashcards** con sistema de repaso espaciado para memorización efectiva
- ✅ **Práctica de escritura** con verificación automática y retroalimentación
- ✅ **Organización de oraciones** con drag & drop para aprendizaje kinestésico
- ✅ **Ejemplos personalizados** (hasta 100 por usuario) para práctica contextualizada

### 📊 Para Seguimiento
- ✅ **Sistema de progreso** con estadísticas detalladas por categoría
- ✅ **12 logros desbloqueables** para gamificación del aprendizaje
- ✅ **Rachas de estudio** para mantener la motivación
- ✅ **Historial de actividad** con línea de tiempo interactiva
- ✅ **Metas personalizables** para establecer objetivos diarios

### 🎨 Experiencia de Usuario
- ✅ **Modo oscuro** compatible para estudio nocturno
- ✅ **Diseño responsive** optimizado para móviles, tablets y desktop
- ✅ **Animaciones suaves** con AOS y Animate.css
- ✅ **Interfaz intuitiva** con feedback visual inmediato
- ✅ **Atajos de teclado** para usuarios avanzados

---

## 📁 Estructura del Proyecto
comas_puntos_flask/
├── 📄 app.py # Aplicación principal Flask (API y rutas)
├── 📄 models.py # Modelos de base de datos SQLAlchemy
├── 📄 config.py # Configuración de la aplicación
├── 📄 requirements.txt # Dependencias del proyecto
├── 📄 .gitignore # Archivos ignorados por git
│
├── 📁 data/ # Datos de la aplicación
│ ├── 📄 ejercicios.json # 100 ejercicios predefinidos
│ └── 📄 flashcards.json # 50 flashcards de estudio
│
├── 📁 static/ # Archivos estáticos
│ ├── 📁 css/
│ │ └── 📄 style.css # Estilos personalizados
│ └── 📁 js/
│ ├── 📄 flashcards.js # Lógica de flashcards interactivas
│ ├── 📄 organizar.js # Sistema drag & drop para organizar
│ └── 📄 practica.js # Lógica de práctica de escritura
│
└── 📁 templates/ # Plantillas HTML
├── 📄 base.html # Plantilla base con navbar y footer
├── 📄 index.html # Página de inicio
├── 📄 login.html # Inicio de sesión
├── 📄 register.html # Registro de usuarios
├── 📄 teoria.html # Teoría gramatical
├── 📄 practica.html # Práctica de escritura
├── 📄 organizar.html # Juego de organizar oraciones
├── 📄 flashcards.html # Flashcards interactivas
├── 📄 ejemplos.html # Gestión de ejemplos personalizados
├── 📄 creador.html # Creador de ejercicios
└── 📄 puntuacion.html # Estadísticas y progreso

text

---

## 🚀 Instalación

### Requisitos Previos
- Python 3.8 o superior
- pip (gestor de paquetes de Python)
- Git (opcional, para clonar)

### Pasos de Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/Hernank10/comas_puntos_flask.git
cd comas_puntos_flask

# 2. Crear entorno virtual
python3 -m venv venv

# 3. Activar entorno virtual
# En Linux/Mac:
source venv/bin/activate
# En Windows:
# venv\Scripts\activate

# 4. Instalar dependencias
pip install -r requirements.txt

# 5. Inicializar base de datos
python
>>> from app import app, db
>>> with app.app_context():
...     db.create_all()
...
>>> exit()

# 6. Ejecutar la aplicación
python app.py

# 7. Abrir en navegador
http://localhost:5000
Instalación Rápida (Script Automático)
bash
# Dar permisos y ejecutar
chmod +x setup.sh
./setup.sh
🎮 Cómo Usar
1. Registro e Inicio de Sesión
Crea una cuenta gratis con email y contraseña

Inicia sesión para guardar tu progreso

Opción de "Recordarme" para acceso rápido

2. Estudiar Teoría 📖
Navega por las 5 categorías gramaticales

Lee las reglas y ejemplos explicativos

Accede a ejercicios relacionados

3. Practicar Escritura ✍️
Escribe oraciones con la puntuación correcta

Recibe retroalimentación inmediata

Consulta explicaciones detalladas

4. Organizar Oraciones 🔀
Arrastra y suelta partes de oraciones

Forma la estructura correcta

Verifica tu respuesta

5. Estudiar con Flashcards 🃏
Voltea tarjetas para aprender reglas

Modo repaso espaciado

Marca tarjetas como dominadas

6. Crear Ejercicios Personalizados ✨
Diseña tus propios ejemplos

Guarda hasta 100 ejercicios

Practica con contenido relevante

7. Seguir tu Progreso 📊
Visualiza estadísticas detalladas

Desbloquea logros

Establece metas diarias

📚 Categorías Gramaticales
#	Categoría	Descripción	Ejemplo	Dificultad
1	Coma Separativa	Separa oraciones completas unidas por conjunciones	"El equipo ganó, y los jugadores celebraron."	⭐ Fácil
2	Coma Elíptica	Reemplaza un verbo omitido en estructuras paralelas	"Einstein, genio del siglo XX; Marie Curie, pionera."	⭐⭐ Medio
3	Coma Vocativa	Aísla el llamado directo a una persona	"Carlos, ¿puedes ayudarme?"	⭐ Fácil
4	Coma de Enlace	Después de conectores discursivos	"Sin embargo, no todos estuvieron de acuerdo."	⭐⭐ Medio
5	Punto y Coma	Pausa intermedia en enumeraciones complejas	"Visitamos París, Francia; Roma, Italia; Madrid, España."	⭐⭐⭐ Avanzado
🏆 Sistema de Logros
Logro	Requisito	Recompensa
🚀 Primeros Pasos	Completar 10 ejercicios	10 puntos
🔥 Aprendiz Dedicado	7 días de racha	20 puntos
⭐ Maestro Separativa	20 correctas en coma separativa	30 puntos
💫 Genio Elíptica	15 correctas en coma elíptica	30 puntos
📅 Racha de 30 días	Practicar 30 días consecutivos	50 puntos
🏆 100 Ejercicios	Completar 100 ejercicios	100 puntos
🎯 Precisión Perfecta	90% aciertos en 50 ejercicios	75 puntos
🧭 Explorador	Probar todas las categorías	40 puntos
📊 Estadísticas del Proyecto
text
📊 TOTALES
├── 📝 Ejercicios: 100
├── 🃏 Flashcards: 50
├── 📚 Categorías: 5
├── 🏆 Logros: 12
├── 📁 Archivos Python: 8
├── 📄 Templates HTML: 11
├── 🎨 Archivos JS: 3
└── 📦 Dependencias: 6
🛠️ Tecnologías
Backend
Flask 2.3+ - Framework web Python

SQLAlchemy - ORM para base de datos

Flask-Login - Autenticación de usuarios

SQLite - Base de datos ligera

Werkzeug - Seguridad y hashing

Frontend
Bootstrap 5 - Framework CSS responsive

JavaScript - Interactividad en cliente

Chart.js - Gráficos interactivos

AOS - Animaciones al hacer scroll

Animate.css - Animaciones CSS

Herramientas de Desarrollo
Git - Control de versiones

GitHub - Repositorio remoto

pip - Gestor de paquetes

venv - Entorno virtual Python

🤝 Contribuir
Las contribuciones son bienvenidas y apreciadas. Aquí hay algunas formas de contribuir:

📝 Reportar Bugs
Abre un issue en GitHub

Describe el problema detalladamente

Incluye pasos para reproducirlo

Adjunta capturas de pantalla si es posible

💡 Sugerir Mejoras
Abre un issue con la etiqueta "enhancement"

Describe la funcionalidad que te gustaría

Explica por qué sería útil

🔧 Enviar Pull Requests
Fork el repositorio

Crea una rama (git checkout -b feature/AmazingFeature)

Commit tus cambios (git commit -m 'Add AmazingFeature')

Push a la rama (git push origin feature/AmazingFeature)

Abre un Pull Request

📋 Guía de Estilo
Python: sigue PEP 8

HTML: indentación de 2 espacios

JavaScript: camelCase para variables

Commits: mensajes claros en español

📝 Licencia
Este proyecto está bajo la Licencia MIT
