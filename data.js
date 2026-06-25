// data.js
// Datos simulados y parámetros para el modelo demográfico de Japón (1950 - 2060)

const REGIONS = [
    {
        id: "kanto",
        name: "Kanto (Tokyo Megalopolis)",
        coords: [35.6895, 139.6917],
        // Parámetros iniciales 1950
        P0: 15.0, // Millones
        // Funciones de parámetros a lo largo del tiempo (año)
        r_base: 0.035, // Tasa de crecimiento alta
        K_base: 45.0, // Capacidad de carga máxima
        isMegacity: true
    },
    {
        id: "kansai",
        name: "Kansai (Osaka/Kyoto)",
        coords: [34.6937, 135.5023],
        P0: 12.0,
        r_base: 0.025,
        K_base: 22.0,
        isMegacity: false
    },
    {
        id: "chubu",
        name: "Chubu (Nagoya)",
        coords: [35.1815, 136.9066],
        P0: 9.0,
        r_base: 0.02,
        K_base: 15.0,
        isMegacity: false
    },
    {
        id: "kyushu",
        name: "Kyushu",
        coords: [33.5902, 130.4017],
        P0: 11.0,
        r_base: 0.015,
        K_base: 14.0,
        isMegacity: false
    },
    {
        id: "hokkaido",
        name: "Hokkaido",
        coords: [43.0618, 141.3545],
        P0: 4.5,
        r_base: 0.01,
        K_base: 6.0,
        isMegacity: false
    },
    {
        id: "tohoku",
        name: "Tohoku",
        coords: [38.2682, 140.8694],
        P0: 9.5,
        r_base: 0.01,
        K_base: 11.0,
        isMegacity: false
    },
    {
        id: "chugoku",
        name: "Chugoku",
        coords: [34.3853, 132.4553],
        P0: 7.0,
        r_base: 0.012,
        K_base: 8.5,
        isMegacity: false
    },
    {
        id: "shikoku",
        name: "Shikoku",
        coords: [33.8392, 132.7653],
        P0: 4.5,
        r_base: 0.008,
        K_base: 5.0,
        isMegacity: false
    }
];

const STORY_EVENTS = {
    1950: {
        text: "> Año 1950. Japón se reconstruye tras la guerra.\n> Millones de vidas comienzan una nueva historia.\n> Focos de población estables.",
        kpis: { age: 22.3, birth: "28.1‰", density: 4120, urban: 30, rural: 80 }
    },
    1980: {
        text: "> Año 1980. El milagro económico.\n> Tokio se transforma en la ciudad más brillante del planeta.\n> Migración masiva del campo a la ciudad.",
        kpis: { age: 32.5, birth: "13.6‰", density: 10500, urban: 60, rural: 40 }
    },
    2000: {
        text: "> Año 2000. Los trenes nunca duermen.\n> Tokio alcanza niveles históricos de densidad.\n> Comienza el estancamiento económico.",
        kpis: { age: 41.2, birth: "9.5‰", density: 13800, urban: 80, rural: 20 }
    },
    2025: {
        text: "> Año 2025. Hiperdensidad en Tokio.\n> Los jóvenes persiguen carreras. Los nacimientos disminuyen drásticamente.\n> Alerta demográfica activada.",
        kpis: { age: 49.8, birth: "6.8‰", density: 15400, urban: 92, rural: 8 }
    },
    2040: {
        text: "> Año 2040. Las escuelas rurales cierran.\n> La población envejece rápidamente.\n> Zonas enteras de la periferia quedan despobladas.",
        kpis: { age: 54.3, birth: "5.2‰", density: 14200, urban: 95, rural: 4 }
    },
    2060: {
        text: "> Año 2060. Las luces siguen encendidas.\n> Las personas ya no.\n> Solo Tokio mantiene actividad, absorbiendo las últimas chispas de vida.",
        kpis: { age: 58.9, birth: "4.1‰", density: 11000, urban: 98, rural: 2 }
    }
};

const AI_CONCLUSIONS = {
    1950: "Análisis: Fase de recuperación post-guerra. Crecimiento orgánico equilibrado en todo el territorio. Riesgo sistémico: Bajo.",
    1980: "Análisis: Hiper-crecimiento industrial. Patrones de migración acelerados hacia Kanto y Kansai. Advertencia temprana de desequilibrio territorial.",
    2000: "Análisis: Pico poblacional inminente. El modelo logístico muestra agotamiento de la tasa 'r'. Estancamiento demográfico proyectado.",
    2025: "Análisis: CRÍTICO. Tasa de reemplazo por debajo del umbral de viabilidad. Densificación extrema en Tokio agrava la caída de fertilidad.",
    2040: "Análisis: DECLIVE ACELERADO. Colapso de infraestructuras en regiones periféricas. Capacidad de carga 'K' en caída libre excepto en la capital.",
    2060: "Análisis: ESTADO TERMINAL. Agujero negro demográfico en Tokio. La superestructura sobrevive, pero el volumen biométrico es insuficiente para mantener el sistema."
};
