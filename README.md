# TOKYO 2060: EL ÚLTIMO LATIDO DE LA MEGACIUDAD

**NEXUS TOKYO DEMOGRAPHIC ENGINE**

Una experiencia inmersiva interactiva que simula la evolución demográfica de Japón desde 1950 hasta 2060, utilizando ecuaciones logísticas modificadas acopladas con migración urbana.

## Características

- **Simulación Matemática en Tiempo Real:** Motor de simulación en JavaScript (Método de Euler modificado) que calcula el flujo de población de las regiones periféricas hacia Tokio, con descenso del factor `r` a lo largo del tiempo.
- **Visualización Geoespacial (Leaflet):** Mapa oscuro con efectos *Cyberpunk* que muestra clústeres de población adaptando su tamaño y color a medida que el tiempo avanza.
- **Aesthetic Premium:** Glassmorphism, texturas CRT, neon glows fluidos. Todo ejecutado a 60 FPS con animaciones puras en CSS y GSAP.
- **Modo Documental Automático:** Un reproductor narrativo que viaja a través de la línea temporal sincronizando UI, KPIs y narrativas automáticas.

## Estructura del Proyecto

```
Tokyo2060/
│
├── index.html        # Estructura SPA (Single Page Application)
├── styles.css        # Tema Cyberpunk y Layout
├── script.js         # Lógica de renderizado, animaciones y Motor Demográfico JS
├── data.js           # Parámetros base y Storytelling
│
├── app.py            # Motor Demográfico avanzado en Python (Backend Opcional)
└── requirements.txt  # Dependencias del Backend
```

## Ejecución en Localhost

Al ser una aplicación que separa el core de la interfaz de la API, puede ejecutarse de dos formas:

### 1. Solo Frontend (Recomendado para despliegues estáticos)

El motor demográfico está embebido en JavaScript, por lo que no es estrictamente necesario el backend para disfrutar de la experiencia visual.

1. Navega a la carpeta del proyecto.
2. Abre `index.html` directamente en tu navegador, o utiliza un servidor estático ligero:
   ```bash
   npx serve .
   # o con python:
   python -m http.server 8000
   ```
3. Visita `http://localhost:8000`.

### 2. Motor Python (Opcional - Math Lab)

Para comprobar la simulación en Python (que utiliza `scipy` para resolver ODEs de mayor complejidad), puedes arrancar el backend:

1. Crea un entorno virtual e instala las dependencias:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. Ejecuta el servidor:
   ```bash
   python app.py
   ```
3. La API estará disponible en `http://localhost:5000/api/simulate`.

## Instrucciones de Despliegue

La aplicación está diseñada para ser completamente estática (Serverless) en su capa visual, lo que permite un despliegue gratuito y universal en las mejores plataformas de hosting modernas.

### GitHub Pages

1. Inicializa un repositorio Git y haz commit de tus archivos (sin incluir `venv`).
2. Sube el repositorio a GitHub.
3. Ve a **Settings > Pages**.
4. En **Build and deployment**, selecciona la rama `main` (o `master`) y la carpeta `/(root)`.
5. Haz clic en **Save**. En unos minutos, tu app estará en vivo.

### Netlify

1. Inicia sesión en [Netlify](https://app.netlify.com/).
2. Arrastra y suelta la carpeta `Tokyo2060` en el área "Drag and drop your site output folder here".
3. *Opcional:* Conecta tu repositorio de GitHub para despliegues automáticos (CI/CD). Como no hay paso de compilación, el directorio base será `/` y no requiere comandos de Build.

### Vercel

1. Instala el CLI de Vercel: `npm i -g vercel`.
2. En la terminal de tu proyecto, ejecuta: `vercel`.
3. Sigue las instrucciones interactivas. Dado que es puro HTML/CSS/JS, Vercel detectará el proyecto estático automáticamente y lo desplegará en segundos.
4. También puedes importarlo desde tu cuenta web en [Vercel](https://vercel.com/) vinculando el repositorio de GitHub.

## Accesibilidad y Responsive

- La navegación está adaptada a resoluciones móviles y tablets. Los paneles utilizan flexbox para reorganizarse verticalmente en pantallas estrechas.
- Se ha incluido alto contraste (Neón sobre fondo Oscuro) para asegurar la legibilidad temática.

---

*"Año 2060. Las luces siguen encendidas. Las personas ya no."*
