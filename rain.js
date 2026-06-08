// Rain - Animación de Lluvia Realista
let rainAnimationId;
let rainRunning = false;

class Raindrop {
    constructor(x, y, speed, opacity) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.opacity = opacity;
        this.length = Math.random() * 10 + 10;
        this.angle = Math.PI / 6 + Math.random() * 0.2; // Ángulo diagonal realista
    }

    update(canvasWidth, canvasHeight) {
        // Movimiento con viento simulado
        this.x += Math.sin(this.angle) * this.speed * 0.5;
        this.y += this.speed;

        // Reiniciar si sale de la pantalla
        if (this.y > canvasHeight || this.x > canvasWidth) {
            this.x = Math.random() * canvasWidth;
            this.y = -10;
            this.speed = Math.random() * 4 + 2;
            this.opacity = Math.random() * 0.5 + 0.3;
        }

        if (this.x < -10) {
            this.x = canvasWidth;
        }
    }

    draw(ctx) {
        ctx.strokeStyle = `rgba(200, 220, 255, ${this.opacity})`;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';

        const xEnd = this.x + Math.cos(this.angle) * this.length;
        const yEnd = this.y + Math.sin(this.angle) * this.length;

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(xEnd, yEnd);
        ctx.stroke();
    }
}

function initRain() {
    const canvas = document.getElementById('rainCanvas');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const ctx = canvas.getContext('2d');
    const intensityInput = document.getElementById('rainIntensity');
    const toggleBtn = document.getElementById('toggleRain');
    const intensityValue = document.getElementById('intensityValue');

    // Crear gotas de lluvia
    let raindrops = [];
    function createRaindrops(count) {
        raindrops = [];
        for (let i = 0; i < count; i++) {
            raindrops.push(
                new Raindrop(
                    Math.random() * canvas.width,
                    Math.random() * canvas.height,
                    Math.random() * 4 + 2,
                    Math.random() * 0.5 + 0.3
                )
            );
        }
    }

    createRaindrops(100);

    rainRunning = true;

    // Variables para la animación del rayos
    let lightning = null;
    let lightningTimer = 0;
    const lightningInterval = 8000; // Cada 8 segundos aprox

    function createLightning() {
        if (Math.random() < 0.1) { // 10% de probabilidad
            lightning = {
                x: Math.random() * canvas.width,
                branches: generateLightningBranches(
                    Math.random() * canvas.width,
                    0,
                    Math.random() * canvas.width,
                    Math.random() * canvas.height * 0.5
                ),
                life: 0,
                maxLife: 3
            };
            lightningTimer = 0;
        }
    }

    function generateLightningBranches(x1, y1, x2, y2) {
        const branches = [];
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const randomOffset = (Math.random() - 0.5) * 100;

        branches.push({ x1, y1, x2: midX + randomOffset, y2: midY });
        branches.push({ x1: midX + randomOffset, y1: midY, x2, y2 });

        return branches;
    }

    // Event Listeners
    intensityInput.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        intensityValue.textContent = value;
        createRaindrops(value);
    });

    toggleBtn.addEventListener('click', () => {
        rainRunning = !rainRunning;
    });

    // Redimensionar canvas
    window.addEventListener('resize', () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    });

    function update() {
        raindrops.forEach(drop => drop.update(canvas.width, canvas.height));

        lightningTimer++;
        if (lightningTimer > lightningInterval / 16) {
            createLightning();
        }

        if (lightning) {
            lightning.life += 1;
            if (lightning.life > lightning.maxLife) {
                lightning = null;
            }
        }
    }

    function drawRain() {
        // Fondo del cielo
        const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGradient.addColorStop(0, '#1a1a2e');
        skyGradient.addColorStop(1, '#16213e');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Nubes oscuras
        ctx.fillStyle = 'rgba(50, 50, 70, 0.7)';
        for (let i = 0; i < 5; i++) {
            const cloudX = (i * canvas.width / 4 + Date.now() / 100) % canvas.width;
            drawCloud(cloudX, 30 + i * 20, 80 + i * 10);
        }

        // Dibujar gotas de lluvia
        if (rainRunning) {
            raindrops.forEach(drop => drop.draw(ctx));
        }

        // Dibujar rayos
        if (lightning) {
            const opacity = 1 - (lightning.life / lightning.maxLife);
            ctx.strokeStyle = `rgba(255, 255, 200, ${opacity})`;
            ctx.lineWidth = 2;
            ctx.shadowColor = `rgba(255, 255, 200, ${opacity})`;
            ctx.shadowBlur = 20;

            lightning.branches.forEach(branch => {
                ctx.beginPath();
                ctx.moveTo(branch.x1, branch.y1);
                ctx.lineTo(branch.x2, branch.y2);
                ctx.stroke();
            });

            ctx.shadowBlur = 0;
        }

        // Efecto de lluvia en el suelo
        ctx.fillStyle = 'rgba(100, 150, 200, 0.1)';
        for (let i = 0; i < raindrops.length / 10; i++) {
            const drop = raindrops[Math.floor(Math.random() * raindrops.length)];
            if (drop.y > canvas.height - 50) {
                ctx.beginPath();
                ctx.arc(drop.x, canvas.height - 10, Math.random() * 3 + 1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Información
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '14px Arial';
        ctx.fillText(`Gotas: ${raindrops.length}`, 10, 20);
        ctx.fillText(rainRunning ? 'Lloviendo...' : 'Pausado', 10, 40);
    }

    function drawCloud(x, y, size) {
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.arc(x + size * 0.8, y - size * 0.3, size * 0.7, 0, Math.PI * 2);
        ctx.arc(x - size * 0.8, y - size * 0.3, size * 0.7, 0, Math.PI * 2);
        ctx.fill();
    }

    function rainLoop() {
        if (rainRunning) {
            update();
        }
        drawRain();
        rainAnimationId = requestAnimationFrame(rainLoop);
    }

    rainLoop();
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', () => {
    const rainCanvas = document.getElementById('rainCanvas');
    if (rainCanvas) {
        // La lluvia se inicializa cuando se accede a la sección
    }
});
