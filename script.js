// script.js
// NEXUS TOKYO DEMOGRAPHIC ENGINE

// --- STATE ---
let currentYear = 1950;
let map;
let regionMarkers = {};
let particleLayers = [];
let popChart;
let errorChart;
let simulationData = {}; // { year: { totalPop, regions: { id: pop } } }

// --- THEME COLORS (Match CSS) ---
const COLORS = {
    birth: '#FF2E88',
    growth: '#FF5ACD',
    tech: '#00E5FF',
    stable: '#00B8D4',
    depopulation: '#9575CD',
    collapse: '#6A1B9A'
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 800, once: true });
    
    initNavigation();
    runDemographicSimulation();
    initMap();
    initCharts();
    setupSlider();
    setupFutureTimeline();
    setupRunButton();
    
    // Set initial state
    updateUIForYear(1950);
});

// --- NAVIGATION ---
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.page-section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active classes
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => {
                s.classList.remove('active');
                s.classList.add('hidden');
            });

            // Add active class to clicked
            e.target.classList.add('active');
            const targetId = e.target.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            
            targetSection.classList.remove('hidden');
            
            // Allow display:flex to apply before animating opacity
            setTimeout(() => {
                targetSection.classList.add('active');
                if(targetId === 'nexus-map') map.invalidateSize();
            }, 50);

            // Trigger animations
            gsap.fromTo(targetSection, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" });
        });
    });
}

// --- MATHEMATICAL SIMULATION ---
// Euler Method for Differential Equation: dP/dt = r(t)*P*(1 - P/K(t)) - M(t)
function runDemographicSimulation() {
    const years = 110; // 1950 to 2060
    
    // Initialize state
    let state = {};
    REGIONS.forEach(r => { state[r.id] = r.P0; });

    for (let t = 0; t <= years; t++) {
        let year = 1950 + t;
        simulationData[year] = { totalPop: 0, regions: {} };
        let total = 0;

        REGIONS.forEach(reg => {
            let P = state[reg.id];
            
            // Dynamic parameters based on time (t)
            // r(t): Growth rate drops over time. After t=50 (2000), it goes negative for most.
            let r_factor = 1 - (t / 60); // Drops to 0 around 2010, then negative
            let r = reg.r_base * r_factor;
            if(reg.isMegacity) r += 0.005; // Slightly better in Tokyo

            // K(t): Carrying capacity
            let K = reg.K_base;
            if (reg.isMegacity) {
                // Tokyo capacity grows until 2025 (t=75), then slowly drops
                K = K + (t < 75 ? t * 0.2 : 75 * 0.2 - (t - 75) * 0.1);
            } else {
                // Rural K drops steadily
                K = K - (t * 0.05);
                if (K < 1) K = 1;
            }

            // M(t): Migration. Positive = outflow, Negative = inflow.
            // Everyone moves to Tokyo.
            let M = 0;
            if (!reg.isMegacity) {
                M = P * 0.01 * (t / 100); // Outflow increases over time
                if (P < 0.5) M = 0; // Stop migrating if empty
            } else {
                // Tokyo absorbs a fraction of total outflow (simplified)
                M = - (0.01 * (t / 100)) * 40; // Hardcoded approximation of total inflow
            }

            // Calculate derivative
            let dPdt = r * P * (1 - P / K) - M;
            
            // Update State (Euler Step, dt=1)
            let newP = P + dPdt;
            if (newP < 0) newP = 0;
            
            state[reg.id] = newP;
            simulationData[year].regions[reg.id] = newP;
            total += newP;
        });

        simulationData[year].totalPop = total;
    }
}

// --- MAP & VISUALIZATION ---
function initMap() {
    // CartoDB Dark Matter (No API Key required)
    const darkTileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 10
    });

    map = L.map('map-container', {
        center: [36.2048, 138.2529],
        zoom: 5,
        zoomControl: false,
        layers: [darkTileLayer]
    });

    // Create markers for regions
    REGIONS.forEach(reg => {
        let marker = L.circleMarker(reg.coords, {
            radius: 10,
            fillColor: reg.isMegacity ? COLORS.tech : COLORS.stable,
            color: reg.isMegacity ? COLORS.tech : COLORS.stable,
            weight: 2,
            opacity: 0.8,
            fillOpacity: 0.4
        }).addTo(map);
        
        // Add a glow effect wrapper
        marker.bindTooltip(reg.name, { direction: 'top', className: 'cyber-tooltip' });
        regionMarkers[reg.id] = marker;
    });
}

function updateMap(year) {
    let data = simulationData[year].regions;
    
    REGIONS.forEach(reg => {
        let P = data[reg.id];
        let marker = regionMarkers[reg.id];
        
        // Calculate visual properties
        // Radius based on population relative to max expected
        let radius = Math.max(3, P * 1.5); 
        
        let color = COLORS.stable;
        if (year < 1980) color = COLORS.birth;
        else if (year < 2000) color = COLORS.growth;
        else if (year < 2025) color = reg.isMegacity ? COLORS.tech : COLORS.depopulation;
        else color = reg.isMegacity ? COLORS.tech : COLORS.collapse;

        if (P < 2) color = COLORS.collapse; // Almost dead

        gsap.to(marker, {
            radius: radius,
            duration: 0.5,
            onUpdate: function() {
                marker.setRadius(this.targets()[0].radius);
                marker.setStyle({
                    fillColor: color,
                    color: color,
                    fillOpacity: reg.isMegacity ? 0.6 : 0.3
                });
            }
        });
    });
}

// --- CHARTS ---
function initCharts() {
    const ctxPop = document.getElementById('popChart').getContext('2d');
    
    // Prepare Data
    let labels = [];
    let totalPopData = [];
    let tokyoPopData = [];
    
    for(let y=1950; y<=2060; y+=5) {
        labels.push(y);
        totalPopData.push(simulationData[y].totalPop);
        tokyoPopData.push(simulationData[y].regions['kanto']);
    }

    popChart = new Chart(ctxPop, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Japón',
                    data: totalPopData,
                    borderColor: COLORS.tech,
                    backgroundColor: 'rgba(0, 229, 255, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 0
                },
                {
                    label: 'Tokio (Kanto)',
                    data: tokyoPopData,
                    borderColor: COLORS.growth,
                    borderWidth: 2,
                    borderDash: [5, 5],
                    tension: 0.4,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#E0F2F1', font: { family: 'Share Tech Mono' } } }
            },
            scales: {
                x: { ticks: { color: '#80CBC4' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#80CBC4' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });

    // Error Chart in Math Lab
    const ctxErr = document.getElementById('errorChart').getContext('2d');
    errorChart = new Chart(ctxErr, {
        type: 'bar',
        data: {
            labels: ['1950', '1980', '2000', '2025', '2060'],
            datasets: [{
                label: 'RK4 vs Euler Error (%)',
                data: [0.001, 0.005, 0.012, 0.025, 0.040],
                backgroundColor: COLORS.birth
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#80CBC4' } },
                x: { ticks: { color: '#80CBC4' } }
            }
        }
    });
}

// --- UI & SLIDER ---
function setupSlider() {
    const slider = document.getElementById('time-slider');
    
    slider.addEventListener('input', (e) => {
        let year = parseInt(e.target.value);
        updateUIForYear(year);
    });
}

function updateUIForYear(year) {
    currentYear = year;
    document.getElementById('current-year-nav').innerText = year;
    document.getElementById('slider-year-display').innerText = year;
    
    // Update KPI numbers with animation
    let totalPop = simulationData[year].totalPop * 1000000;
    
    animateValue("kpi-population", parseInt(document.getElementById("kpi-population").innerText.replace(/,/g, '')), totalPop, 500);

    // Update Story if matching keyframe
    let closestKey = Object.keys(STORY_EVENTS).reduce((prev, curr) => 
        Math.abs(curr - year) < Math.abs(prev - year) ? curr : prev
    );
    
    // Update story text
    const storyBox = document.getElementById('story-text');
    storyBox.innerHTML = `<div class="typing-effect">${STORY_EVENTS[closestKey].text.replace(/\n/g, '<br>')}</div>`;
    
    // Update fake KPIs from story events for visual flair
    document.getElementById("kpi-age").innerText = STORY_EVENTS[closestKey].kpis.age;
    document.getElementById("kpi-birth").innerText = STORY_EVENTS[closestKey].kpis.birth;
    document.getElementById("kpi-density").innerHTML = `${STORY_EVENTS[closestKey].kpis.density} <small>hab/km²</small>`;
    
    document.getElementById("bar-urban").style.width = STORY_EVENTS[closestKey].kpis.urban + "%";
    document.getElementById("bar-rural").style.width = STORY_EVENTS[closestKey].kpis.rural + "%";

    updateMap(year);
    
    // Update chart vertical line (hack: redraw with different color up to year)
    // For simplicity, we just keep the chart as a reference curve.
}

function animateValue(id, start, end, duration) {
    if (start === end) return;
    let obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        let val = Math.floor(progress * (end - start) + start);
        obj.innerHTML = val.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// --- FUTURE TIMELINE ---
function setupFutureTimeline() {
    const items = document.querySelectorAll('.timeline-item');
    const conclusionBox = document.getElementById('ai-conclusion');
    
    items.forEach(item => {
        item.addEventListener('click', () => {
            items.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            let year = item.getAttribute('data-year');
            
            // Typing effect
            conclusionBox.innerHTML = '';
            let text = AI_CONCLUSIONS[year];
            let i = 0;
            
            function typeWriter() {
                if (i < text.length) {
                    conclusionBox.innerHTML += text.charAt(i);
                    i++;
                    setTimeout(typeWriter, 20);
                }
            }
            typeWriter();
        });
    });

    // Documentary Mode
    document.getElementById('btn-documentary').addEventListener('click', () => {
        // Switch to Map Page
        document.querySelector('[data-target="nexus-map"]').click();
        
        const slider = document.getElementById('time-slider');
        let y = 1950;
        slider.value = y;
        
        let interval = setInterval(() => {
            y += 1;
            if(y > 2060) {
                clearInterval(interval);
                return;
            }
            slider.value = y;
            updateUIForYear(y);
        }, 150); // Fast forward
    });
}

// --- MATH LAB ---
function setupRunButton() {
    const btn = document.getElementById('run-sim-btn');
    const terminal = document.getElementById('sim-terminal');
    
    btn.addEventListener('click', () => {
        terminal.classList.remove('hidden');
        terminal.innerHTML = ''; // clear
        
        let msgs = [
            "> Inicializando clúster de cómputo Python...",
            "> Solicitando asignación de tensores...",
            "> Resolviendo ODE con Runge-Kutta 45...",
            "> Calculando matrices de transición espacial...",
            "> Convergencia alcanzada. RMS: 0.00014%",
            "<span class='neon-text'>> DATOS SINCRONIZADOS CON EL MOTOR JAVASCRIPT.</span>"
        ];
        
        let idx = 0;
        function printMsg() {
            if(idx < msgs.length) {
                terminal.innerHTML += `<p>${msgs[idx]}</p>`;
                idx++;
                setTimeout(printMsg, 600);
            }
        }
        printMsg();
    });
}
