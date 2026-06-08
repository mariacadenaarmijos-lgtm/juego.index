// Game - Lógica del Juego Mario
let gameStarted = false;
let gameAnimationId;

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 40;
        this.velocityY = 0;
        this.velocityX = 0;
        this.jumping = false;
        this.color = '#ff0000';
        this.speed = 5;
        this.jumpPower = 15;
    }

    update(platforms, canvasWidth, canvasHeight) {
        // Aplicar gravedad
        this.velocityY += 0.6;

        // Limitar velocidad de caída
        if (this.velocityY > 15) {
            this.velocityY = 15;
        }

        // Actualizar posición
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Limites horizontales
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvasWidth) this.x = canvasWidth - this.width;

        // Colisión con plataformas
        this.jumping = true;
        platforms.forEach(platform => {
            if (
                this.velocityY >= 0 &&
                this.y + this.height >= platform.y &&
                this.y + this.height <= platform.y + platform.height + 10 &&
                this.x + this.width > platform.x &&
                this.x < platform.x + platform.width
            ) {
                this.velocityY = 0;
                this.y = platform.y - this.height;
                this.jumping = false;
            }
        });

        // Game Over si cae
        if (this.y > canvasHeight) {
            return false;
        }

        return true;
    }

    draw(ctx) {
        // Cuerpo
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Ojos
        ctx.fillStyle = 'white';
        ctx.fillRect(this.x + 8, this.y + 8, 6, 6);
        ctx.fillRect(this.x + 16, this.y + 8, 6, 6);

        // Pupilas
        ctx.fillStyle = 'black';
        ctx.fillRect(this.x + 9, this.y + 9, 3, 3);
        ctx.fillRect(this.x + 17, this.y + 9, 3, 3);
    }

    jump() {
        if (!this.jumping) {
            this.velocityY = -this.jumpPower;
            this.jumping = true;
        }
    }
}

class Enemy {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.velocityX = 2;
        this.color = '#00aa00';
    }

    update(canvasWidth) {
        this.x += this.velocityX;

        if (this.x < 0 || this.x + this.width > canvasWidth) {
            this.velocityX *= -1;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Ojos
        ctx.fillStyle = 'white';
        ctx.fillRect(this.x + 5, this.y + 3, 4, 4);
        ctx.fillRect(this.x + this.width - 9, this.y + 3, 4, 4);

        // Pupilas
        ctx.fillStyle = 'black';
        ctx.fillRect(this.x + 6, this.y + 4, 2, 2);
        ctx.fillRect(this.x + this.width - 8, this.y + 4, 2, 2);
    }

    collidesWith(player) {
        return (
            player.x < this.x + this.width &&
            player.x + player.width > this.x &&
            player.y < this.y + this.height &&
            player.y + player.height > this.y
        );
    }
}

class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 15;
        this.height = 15;
        this.rotation = 0;
        this.collected = false;
    }

    update() {
        this.rotation += 0.1;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffed4e';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    collidesWith(player) {
        return (
            player.x < this.x + this.width &&
            player.x + player.width > this.x &&
            player.y < this.y + this.height &&
            player.y + player.height > this.y
        );
    }
}

function initGame() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    if (gameStarted) return;
    gameStarted = true;

    let player = new Player(50, 200);
    let platforms = [
        { x: 0, y: 380, width: 800, height: 20 }, // Piso
        { x: 150, y: 320, width: 150, height: 20 },
        { x: 500, y: 280, width: 150, height: 20 },
        { x: 300, y: 240, width: 150, height: 20 },
        { x: 600, y: 200, width: 150, height: 20 },
    ];

    let enemies = [
        new Enemy(200, 300, 30, 20),
        new Enemy(550, 260, 30, 20),
    ];

    let coins = [
        new Coin(200, 290),
        new Coin(550, 250),
        new Coin(350, 210),
        new Coin(700, 170),
    ];

    let score = 0;
    let gameOver = false;
    let levelComplete = false;

    const keys = {};

    document.addEventListener('keydown', (e) => {
        keys[e.key] = true;
        if (e.key === ' ') {
            e.preventDefault();
            player.jump();
        }
    });

    document.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });

    document.getElementById('restartBtn').onclick = () => {
        gameStarted = false;
        cancelAnimationFrame(gameAnimationId);
        initGame();
    };

    function update() {
        // Movimiento del jugador
        player.velocityX = 0;
        if (keys['ArrowLeft'] || keys['a']) player.velocityX = -player.speed;
        if (keys['ArrowRight'] || keys['d']) player.velocityX = player.speed;

        // Actualizar jugador
        if (!player.update(platforms, canvas.width, canvas.height)) {
            gameOver = true;
        }

        // Actualizar enemigos
        enemies.forEach(enemy => enemy.update(canvas.width));

        // Colisión con enemigos
        enemies.forEach(enemy => {
            if (enemy.collidesWith(player)) {
                gameOver = true;
            }
        });

        // Colisión con monedas
        coins.forEach(coin => {
            if (!coin.collected && coin.collidesWith(player)) {
                coin.collected = true;
                score += 10;
            }
        });

        // Monedas no recolectadas
        coins = coins.filter(coin => !coin.collected);

        // Verificar si ganó
        if (coins.length === 0 && !levelComplete) {
            levelComplete = true;
            score += 100;
        }

        // Actualizar coins visibles
        coins.forEach(coin => coin.update());
    }

    function draw() {
        // Fondo degradado
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87ceeb');
        gradient.addColorStop(1, '#e0f6ff');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Dibujar nubes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(100, 50, 30, 0, Math.PI * 2);
        ctx.arc(130, 60, 25, 0, Math.PI * 2);
        ctx.arc(70, 60, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(600, 80, 35, 0, Math.PI * 2);
        ctx.arc(640, 70, 30, 0, Math.PI * 2);
        ctx.arc(560, 70, 25, 0, Math.PI * 2);
        ctx.fill();

        // Dibujar plataformas
        ctx.fillStyle = '#8B4513';
        platforms.forEach(platform => {
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 2;
            ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        });

        // Dibujar monedas
        coins.forEach(coin => coin.draw(ctx));

        // Dibujar enemigos
        enemies.forEach(enemy => enemy.draw(ctx));

        // Dibujar jugador
        player.draw(ctx);

        // HUD
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, 30);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`Puntuación: ${score}`, 10, 20);
        ctx.fillText(`Monedas restantes: ${coins.length}`, 250, 20);

        if (gameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
            ctx.font = '24px Arial';
            ctx.fillText(`Puntuación Final: ${score}`, canvas.width / 2, canvas.height / 2 + 40);
        }

        if (levelComplete) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('¡GANASTE!', canvas.width / 2, canvas.height / 2);
            ctx.fillStyle = '#fff';
            ctx.font = '24px Arial';
            ctx.fillText(`Puntuación: ${score}`, canvas.width / 2, canvas.height / 2 + 40);
        }
    }

    function gameLoop() {
        if (!gameOver && !levelComplete) {
            update();
        }
        draw();
        gameAnimationId = requestAnimationFrame(gameLoop);
    }

    gameLoop();
}
