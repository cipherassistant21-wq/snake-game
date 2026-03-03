// High Score Manager with localStorage persistence
class HighScoreManager {
    constructor() {
        this.storageKey = 'snakeGameHighScores';
        this.maxScores = 10;
        this.scores = this.load();
    }

    load() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Failed to load high scores:', e);
            return [];
        }
    }

    save() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.scores));
        } catch (e) {
            console.error('Failed to save high scores:', e);
        }
    }

    isHighScore(score) {
        if (this.scores.length < this.maxScores) return true;
        return score > this.scores[this.scores.length - 1].score;
    }

    getRank(score) {
        for (let i = 0; i < this.scores.length; i++) {
            if (score > this.scores[i].score) return i + 1;
        }
        return this.scores.length + 1;
    }

    addScore(name, score, level) {
        const entry = {
            name: name.substring(0, 10) || 'Anonymous',
            score: score,
            level: level,
            date: new Date().toLocaleDateString()
        };

        const rank = this.getRank(score);
        this.scores.splice(rank - 1, 0, entry);

        if (this.scores.length > this.maxScores) {
            this.scores = this.scores.slice(0, this.maxScores);
        }

        this.save();
        return rank;
    }

    getTopFive() {
        return this.scores.slice(0, 5);
    }

    getTopTen() {
        return this.scores;
    }
}

// Audio System using Web Audio API
class AudioManager {
    constructor() {
        this.ctx = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Audio not supported:', e);
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.ctx) return;

        const oscillator = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.ctx.currentTime);

        gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        oscillator.start(this.ctx.currentTime);
        oscillator.stop(this.ctx.currentTime + duration);
    }

    playEat() {
        this.init();
        // Quick ascending beep
        this.playTone(600, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(800, 0.1, 'sine', 0.2), 50);
    }

    playLevelUp() {
        this.init();
        // Ascending tones
        this.playTone(400, 0.15, 'sine', 0.2);
        setTimeout(() => this.playTone(500, 0.15, 'sine', 0.2), 100);
        setTimeout(() => this.playTone(600, 0.15, 'sine', 0.2), 200);
        setTimeout(() => this.playTone(800, 0.2, 'sine', 0.25), 300);
    }

    playGameOver() {
        this.init();
        // Descending tones
        this.playTone(400, 0.2, 'sine', 0.25);
        setTimeout(() => this.playTone(300, 0.2, 'sine', 0.25), 150);
        setTimeout(() => this.playTone(200, 0.3, 'sine', 0.2), 300);
    }
}

// Particle System for food collection
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 6;
        this.speedY = (Math.random() - 0.5) * 6;
        this.life = 1;
        this.decay = Math.random() * 0.03 + 0.02;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        this.size *= 0.95;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.particles = [];
        this.life = 1;
    }

    spawn() {
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const speed = 2 + Math.random() * 2;
            this.particles.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 2,
                life: 1,
                color: Math.random() > 0.5 ? '#ffd700' : '#fff'
            });
        }
    }

    update() {
        this.life -= 0.05;
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.05;
            p.size *= 0.95;
        });
        this.particles = this.particles.filter(p => p.life > 0);
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    isDead() {
        return this.life <= 0 && this.particles.length === 0;
    }
}

// Touch Controller
class TouchController {
    constructor(game) {
        this.game = game;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.minSwipeDistance = 30;
        this.setupListeners();
    }

    setupListeners() {
        const canvas = this.game.canvas;

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            this.handleSwipe(touchEndX, touchEndY);
        }, { passive: false });

        // Also handle buttons if they exist
        document.querySelectorAll('.touch-btn').forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const dir = btn.dataset.dir;
                this.handleDirection(dir);
            }, { passive: false });
        });
    }

    handleSwipe(endX, endY) {
        const dx = endX - this.touchStartX;
        const dy = endY - this.touchStartY;

        if (Math.abs(dx) < this.minSwipeDistance && Math.abs(dy) < this.minSwipeDistance) {
            return;
        }

        if (Math.abs(dx) > Math.abs(dy)) {
            // Horizontal swipe
            this.handleDirection(dx > 0 ? 'right' : 'left');
        } else {
            // Vertical swipe
            this.handleDirection(dy > 0 ? 'down' : 'up');
        }
    }

    handleDirection(dir) {
        const dirMap = {
            'up': { x: 0, y: -1 },
            'down': { x: 0, y: 1 },
            'left': { x: -1, y: 0 },
            'right': { x: 1, y: 0 }
        };
        if (this.game.isRunning && !this.game.gameOver && !this.game.isPaused) {
            this.game.snake.setDirection(dirMap[dir]);
        }
    }
}

class Snake {
    constructor(gridSize) {
        this.gridSize = gridSize;
        this.reset();
    }

    reset() {
        this.segments = [
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 }
        ];
        this.direction = { x: 0, y: -1 };
        this.nextDirection = { x: 0, y: -1 };
        this.growPending = false;
    }

    get head() {
        return this.segments[0];
    }

    setDirection(dir) {
        if (dir.x !== -this.direction.x && dir.y !== -this.direction.y) {
            this.nextDirection = dir;
        }
    }

    update() {
        this.direction = this.nextDirection;

        const newHead = {
            x: this.head.x + this.direction.x,
            y: this.head.y + this.direction.y
        };

        this.segments.unshift(newHead);

        if (!this.growPending) {
            this.segments.pop();
        } else {
            this.growPending = false;
        }
    }

    grow() {
        this.growPending = true;
    }

    checkSelfCollision() {
        for (let i = 1; i < this.segments.length; i++) {
            if (this.segments[i].x === this.head.x && this.segments[i].y === this.head.y) {
                return true;
            }
        }
        return false;
    }

    isOnSnake(x, y) {
        return this.segments.some(seg => seg.x === x && seg.y === y);
    }
}

class Food {
    constructor(gridSize, gridWidth, gridHeight) {
        this.gridSize = gridSize;
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.position = { x: 0, y: 0 };
        this.spawn([], []);
    }

    spawn(snakeSegments, obstacles = []) {
        let validPosition = false;

        while (!validPosition) {
            this.position.x = Math.floor(Math.random() * this.gridWidth);
            this.position.y = Math.floor(Math.random() * this.gridHeight);

            const onSnake = snakeSegments.some(
                seg => seg.x === this.position.x && seg.y === this.position.y
            );
            const onObstacle = obstacles.some(
                obs => obs.x === this.position.x && obs.y === this.position.y
            );

            validPosition = !onSnake && !onObstacle;
        }
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.gridSize = 20;
        this.gridWidth = this.canvas.width / this.gridSize;
        this.gridHeight = this.canvas.height / this.gridSize;

        this.snake = new Snake(this.gridSize);
        this.food = new Food(this.gridSize, this.gridWidth, this.gridHeight);

        // Level system
        this.level = 1;
        this.POINTS_PER_LEVEL = 50;
        this.score = 0;
        this.eatenCount = 0; // Track food eaten for speed increases

        // Speed settings
        this.baseSpeed = 10; // Starting speed (lower = slower)
        this.minSpeed = 80; // Maximum speed (higher = faster ticks)
        this.maxUpdateInterval = 100; // Starting tick interval (ms) - slower at start
        this.minUpdateInterval = 40; // Minimum tick interval (ms) - floor for max speed
        this.speedDecreasePerFood = 2; // Decrease interval by 2ms per food eaten

        this.gameOver = false;
        this.isRunning = false;
        this.isPaused = false;

        this.lastUpdateTime = 0;
        this.updateInterval = this.maxUpdateInterval;

        // Managers
        this.highScores = new HighScoreManager();
        this.audio = new AudioManager();
        this.particles = [];
        this.sparkles = [];

        // Touch controller
        this.touchController = new TouchController(this);

        // DOM elements
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.finalScoreElement = document.getElementById('finalScore');
        this.finalLevelElement = document.getElementById('finalLevel');
        this.gameOverOverlay = document.getElementById('gameOverOverlay');
        this.startOverlay = document.getElementById('startOverlay');
        this.levelUpOverlay = document.getElementById('levelUpOverlay');
        this.pauseOverlay = document.getElementById('pauseOverlay');
        this.restartBtn = document.getElementById('restartBtn');
        this.startBtn = document.getElementById('startBtn');
        this.menuBtn = document.getElementById('menuBtn');
        this.highScoreList = document.getElementById('highScoreList');
        this.highScoreDisplay = document.getElementById('highScoreDisplay');
        this.nameInput = document.getElementById('nameInput');
        this.nameInputContainer = document.getElementById('nameInputContainer');
        this.submitNameBtn = document.getElementById('submitNameBtn');
        this.newHighScoreText = document.getElementById('newHighScoreText');
        this.scorePulse = document.getElementById('scorePulse');

        this.setupEventListeners();
        this.updateStartScreenLeaderboard();
        this.updateHighScoreIndicator();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        this.restartBtn.addEventListener('click', () => this.restart());
        this.startBtn.addEventListener('click', () => this.start());
        this.menuBtn.addEventListener('click', () => this.goToMenu());

        if (this.submitNameBtn) {
            this.submitNameBtn.addEventListener('click', () => this.submitHighScore());
        }
        if (this.nameInput) {
            this.nameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.submitHighScore();
            });
        }
    }

    handleKeyPress(e) {
        // Handle P for pause
        if (e.key === 'p' || e.key === 'P') {
            if (this.isRunning && !this.gameOver) {
                this.togglePause();
            }
            return;
        }

        // Handle Space to start
        if (e.key === ' ' && !this.isRunning && this.startOverlay.style.display !== 'none') {
            e.preventDefault();
            this.start();
            return;
        }

        if (!this.isRunning || this.gameOver || this.isPaused) return;

        const keyMap = {
            'ArrowUp': { x: 0, y: -1 },
            'ArrowDown': { x: 0, y: 1 },
            'ArrowLeft': { x: -1, y: 0 },
            'ArrowRight': { x: 1, y: 0 },
            'w': { x: 0, y: -1 },
            'W': { x: 0, y: -1 },
            's': { x: 0, y: 1 },
            'S': { x: 0, y: 1 },
            'a': { x: -1, y: 0 },
            'A': { x: -1, y: 0 },
            'd': { x: 1, y: 0 },
            'D': { x: 1, y: 0 }
        };

        if (keyMap[e.key]) {
            e.preventDefault();
            this.snake.setDirection(keyMap[e.key]);
        }
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.pauseOverlay.classList.add('show');
        } else {
            this.pauseOverlay.classList.remove('show');
            this.lastUpdateTime = performance.now();
            this.gameLoop(performance.now());
        }
    }

    start() {
        this.startOverlay.style.display = 'none';
        this.level = 1;
        this.obstacles = [];
        this.score = 0;
        this.eatenCount = 0; // Reset eaten count on start
        this.particles = [];
        this.sparkles = [];
        this.snake.reset();
        this.food.spawn(this.snake.segments, this.obstacles);
        this.updateSpeed();
        this.updateLevelDisplay();
        this.updateScoreDisplay();
        this.updateHighScoreIndicator();
        this.isRunning = true;
        this.gameOver = false;
        this.isPaused = false;
        this.gameLoop(0);
    }

    restart() {
        this.snake.reset();
        this.level = 1;
        this.obstacles = [];
        this.updateSpeed();
        this.food.spawn(this.snake.segments, this.obstacles);
        this.score = 0;
        this.gameOver = false;
        this.particles = [];
        this.sparkles = [];
        this.updateScoreDisplay();
        this.updateLevelDisplay();
        this.updateHighScoreIndicator();
        this.gameOverOverlay.classList.remove('show');
        this.gameOverOverlay.querySelector('.name-input-section')?.remove();
        this.isRunning = true;
        this.isPaused = false;
        this.gameLoop(performance.now());
    }

    goToMenu() {
        this.gameOverOverlay.classList.remove('show');
        this.startOverlay.style.display = 'flex';
        this.updateStartScreenLeaderboard();
    }

    updateSpeed() {
        // Speed increases by eating food, not by level
        // Start at maxUpdateInterval (slower), decrease by speedDecreasePerFood per food eaten
        // Floor at minUpdateInterval (maximum speed)
        const foodBasedInterval = this.maxUpdateInterval - (this.eatenCount * this.speedDecreasePerFood);
        this.updateInterval = Math.max(foodBasedInterval, this.minUpdateInterval);
    }

    spawnObstacles() {
        if (this.level < 3) {
            this.obstacles = [];
            return;
        }

        const obstacleCount = 3 + Math.floor(Math.random() * 3);
        this.obstacles = [];
        const safeZone = { minX: 3, maxX: 15, minY: 3, maxY: 17 };

        for (let i = 0; i < obstacleCount; i++) {
            let validPosition = false;
            let pos;

            while (!validPosition) {
                pos = {
                    x: Math.floor(Math.random() * this.gridWidth),
                    y: Math.floor(Math.random() * this.gridHeight)
                };

                const inSafeZone = pos.x >= safeZone.minX && pos.x <= safeZone.maxX &&
                                   pos.y >= safeZone.minY && pos.y <= safeZone.maxY;
                const onSnake = this.snake.isOnSnake(pos.x, pos.y);
                const onObstacle = this.obstacles.some(obs => obs.x === pos.x && obs.y === pos.y);

                validPosition = !inSafeZone && !onSnake && !onObstacle;
            }

            this.obstacles.push(pos);
        }
    }

    checkObstacleCollision() {
        return this.obstacles.some(
            obs => obs.x === this.snake.head.x && obs.y === this.snake.head.y
        );
    }

    levelUp() {
        this.level++;
        this.updateSpeed();
        this.updateLevelDisplay();
        this.audio.playLevelUp();

        this.isPaused = true;
        this.levelUpOverlay.classList.add('show');

        setTimeout(() => {
            this.levelUpOverlay.classList.remove('show');
            this.spawnObstacles();
            this.food.spawn(this.snake.segments, this.obstacles);
            this.isPaused = false;
            this.lastUpdateTime = performance.now();
            this.gameLoop(performance.now());
        }, 1500);
    }

    updateLevelDisplay() {
        if (this.levelElement) {
            this.levelElement.textContent = this.level;
        }
    }

    updateScoreDisplay() {
        if (this.scoreElement) {
            this.scoreElement.textContent = this.score;
        }
    }

    updateHighScoreIndicator() {
        const best = this.highScores.scores[0]?.score || 0;
        if (this.highScoreDisplay) {
            this.highScoreDisplay.textContent = `Best: ${best}`;
        }
    }

    pulseScore() {
        if (this.scorePulse) {
            this.scorePulse.classList.remove('pulse');
            void this.scorePulse.offsetWidth; // Trigger reflow
            this.scorePulse.classList.add('pulse');
        }
    }

    gameLoop(currentTime) {
        if (!this.isRunning) return;

        if (this.isPaused) {
            requestAnimationFrame((time) => this.gameLoop(time));
            return;
        }

        const deltaTime = currentTime - this.lastUpdateTime;

        if (deltaTime >= this.updateInterval) {
            this.update();
            this.lastUpdateTime = currentTime;
        }

        this.render();

        if (!this.gameOver) {
            requestAnimationFrame((time) => this.gameLoop(time));
        }
    }

    update() {
        this.snake.update();

        // Wall wrapping - wrap snake to opposite side when hitting edges
        if (this.snake.head.x < 0) {
            this.snake.head.x = this.gridWidth - 1;
        } else if (this.snake.head.x >= this.gridWidth) {
            this.snake.head.x = 0;
        }

        if (this.snake.head.y < 0) {
            this.snake.head.y = this.gridHeight - 1;
        } else if (this.snake.head.y >= this.gridHeight) {
            this.snake.head.y = 0;
        }

        // Check self collision
        if (this.snake.checkSelfCollision()) {
            this.endGame();
            return;
        }

        // Check obstacle collision
        if (this.checkObstacleCollision()) {
            this.endGame();
            return;
        }

        // Check food collision
        if (this.snake.head.x === this.food.position.x &&
            this.snake.head.y === this.food.position.y) {
            this.snake.grow();
            this.score += this.level * 10;
            this.updateScoreDisplay();
            this.pulseScore();

            // Spawn particles
            const foodX = this.food.position.x * this.gridSize + this.gridSize / 2;
            const foodY = this.food.position.y * this.gridSize + this.gridSize / 2;
            for (let i = 0; i < 12; i++) {
                this.particles.push(new Particle(foodX, foodY, '#ff6b6b'));
            }

            // Spawn sparkles around snake head
            const sparkle = new Sparkle(
                this.snake.head.x * this.gridSize + this.gridSize / 2,
                this.snake.head.y * this.gridSize + this.gridSize / 2
            );
            sparkle.spawn();
            this.sparkles.push(sparkle);

            this.audio.playEat();
            this.eatenCount++;  // Increase speed by eating
            this.updateSpeed();
            this.food.spawn(this.snake.segments, this.obstacles);

            if (this.score >= this.level * this.POINTS_PER_LEVEL) {
                this.levelUp();
            }
        }

        // Update particles
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => !p.isDead());

        // Update sparkles
        this.sparkles.forEach(s => s.update());
        this.sparkles = this.sparkles.filter(s => !s.isDead());
    }

    endGame() {
        this.gameOver = true;
        this.isRunning = false;
        this.audio.playGameOver();

        this.finalScoreElement.textContent = this.score;
        if (this.finalLevelElement) {
            this.finalLevelElement.textContent = this.level;
        }

        // Check for high score
        const isHighScore = this.highScores.isHighScore(this.score);

        // Clear previous name input section
        const existingSection = this.gameOverOverlay.querySelector('.name-input-section');
        if (existingSection) existingSection.remove();

        if (isHighScore) {
            const rank = this.highScores.getRank(this.score);
            const isTopThree = rank <= 3;

            // Add name input section
            const nameSection = document.createElement('div');
            nameSection.className = 'name-input-section mt-4 flex flex-col items-center';
            nameSection.innerHTML = `
                <div id="newHighScoreText" class="text-2xl font-bold ${isTopThree ? 'text-yellow-400 animate-pulse' : 'text-green-400'} mb-3">
                    ${isTopThree ? 'NEW HIGH SCORE!' : 'New High Score!'}
                </div>
                <p class="text-gray-300 mb-2">Rank #${rank}</p>
                <div id="nameInputContainer" class="flex gap-2">
                    <input type="text" id="nameInput" maxlength="10" placeholder="Your name"
                        class="px-4 py-2 bg-black/50 border border-purple-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 w-40">
                    <button id="submitNameBtn" class="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors">
                        Save
                    </button>
                </div>
            `;
            this.gameOverOverlay.querySelector('.flex.flex-col').appendChild(nameSection);

            this.nameInput = document.getElementById('nameInput');
            this.submitNameBtn = document.getElementById('submitNameBtn');
            this.submitNameBtn.addEventListener('click', () => this.submitHighScore());
            this.nameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.submitHighScore();
            });

            setTimeout(() => this.nameInput?.focus(), 100);
        }

        this.gameOverOverlay.classList.add('show');
    }

    submitHighScore() {
        const name = (this.nameInput?.value || 'Anonymous').trim();
        this.highScores.addScore(name, this.score, this.level);

        // Remove the input section
        const section = this.gameOverOverlay.querySelector('.name-input-section');
        if (section) section.remove();

        // Update the final display
        const rank = this.highScores.getRank(this.score);
        const isTopThree = rank <= 3;

        const rankDisplay = document.createElement('p');
        rankDisplay.className = 'text-xl text-purple-300 mb-4';
        rankDisplay.textContent = `#${rank} on Leaderboard!`;
        this.gameOverOverlay.querySelector('.flex.flex-col').insertBefore(
            rankDisplay,
            this.gameOverOverlay.querySelector('.flex.gap-4')
        );

        this.updateStartScreenLeaderboard();
        this.updateHighScoreIndicator();
    }

    updateStartScreenLeaderboard() {
        if (!this.highScoreList) return;

        const topScores = this.highScores.getTopFive();
        if (topScores.length === 0) {
            this.highScoreList.innerHTML = '<li class="text-gray-500">No high scores yet</li>';
            return;
        }

        this.highScoreList.innerHTML = topScores.map((score, i) => `
            <li class="flex justify-between items-center py-1 ${i < 3 ? 'text-yellow-400' : 'text-gray-300'}">
                <span class="flex items-center gap-2">
                    <span class="font-bold">${i + 1}.</span>
                    <span>${score.name}</span>
                    ${i < 3 ? '<span class="text-yellow-400">★</span>' : ''}
                </span>
                <span class="font-mono">${score.score}</span>
            </li>
        `).join('');
    }

    render() {
        this.drawBackground();
        this.drawGrid();
        this.drawObstacles();
        this.drawFood();
        this.drawSnake();
        this.drawParticles();
    }

    drawObstacles() {
        this.obstacles.forEach(obstacle => {
            const x = obstacle.x * this.gridSize;
            const y = obstacle.y * this.gridSize;
            const size = this.gridSize;

            const gradient = this.ctx.createLinearGradient(x, y, x + size, y + size);
            gradient.addColorStop(0, '#9333ea');
            gradient.addColorStop(0.5, '#7c3aed');
            gradient.addColorStop(1, '#6d28d9');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.roundRect(x + 1, y + 1, size - 2, size - 2, 3);
            this.ctx.fill();

            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            this.ctx.beginPath();
            this.ctx.roundRect(x + 2, y + 2, size - 6, size - 6, 2);
            this.ctx.fill();
        });
    }

    drawBackground() {
        const cellSize = this.gridSize;
        const darkColor = '#0f0f1a';
        const lightColor = '#16162a';

        for (let row = 0; row < this.gridHeight; row++) {
            for (let col = 0; col < this.gridWidth; col++) {
                this.ctx.fillStyle = (row + col) % 2 === 0 ? darkColor : lightColor;
                this.ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
            }
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(147, 51, 234, 0.1)';
        this.ctx.lineWidth = 0.5;

        for (let i = 0; i <= this.gridWidth; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
        }

        for (let i = 0; i <= this.gridHeight; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }

    drawFood() {
        const x = this.food.position.x * this.gridSize;
        const y = this.food.position.y * this.gridSize;
        const size = this.gridSize;
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const radius = size / 2 - 2;

        const gradient = this.ctx.createRadialGradient(
            centerX - radius * 0.3, centerY - radius * 0.3, 0,
            centerX, centerY, radius
        );
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(0.7, '#ff4757');
        gradient.addColorStop(1, '#c0392b');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#27ae60';
        this.ctx.fillRect(centerX - 1.5, y - 3, 3, 6);

        this.ctx.fillStyle = '#2ecc71';
        this.ctx.beginPath();
        this.ctx.ellipse(centerX + 5, y, 4, 2, Math.PI / 4, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.beginPath();
        this.ctx.arc(centerX - radius * 0.3, centerY - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawSnake() {
        this.snake.segments.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            const size = this.gridSize;
            const padding = 1;

            const ratio = index / (this.snake.segments.length - 1);
            const lightness = 60 - ratio * 30;

            const gradient = this.ctx.createLinearGradient(x, y, x + size, y + size);
            gradient.addColorStop(0, `hsl(120, 70%, ${lightness + 10}%)`);
            gradient.addColorStop(1, `hsl(120, 70%, ${lightness - 10}%)`);

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.roundRect(
                x + padding,
                y + padding,
                size - padding * 2,
                size - padding * 2,
                4
            );
            this.ctx.fill();

            if (index === 0) {
                const eyeSize = size / 6;
                const eyeOffset = size / 4;

                let eye1X, eye1Y, eye2X, eye2Y;

                if (this.snake.direction.x === 1) {
                    eye1X = x + size - eyeOffset - eyeSize;
                    eye1Y = y + eyeOffset;
                    eye2X = x + size - eyeOffset - eyeSize;
                    eye2Y = y + size - eyeOffset - eyeSize;
                } else if (this.snake.direction.x === -1) {
                    eye1X = x + eyeOffset;
                    eye1Y = y + eyeOffset;
                    eye2X = x + eyeOffset;
                    eye2Y = y + size - eyeOffset - eyeSize;
                } else if (this.snake.direction.y === -1) {
                    eye1X = x + eyeOffset;
                    eye1Y = y + eyeOffset;
                    eye2X = x + size - eyeOffset - eyeSize;
                    eye2Y = y + eyeOffset;
                } else {
                    eye1X = x + eyeOffset;
                    eye1Y = y + size - eyeOffset - eyeSize;
                    eye2X = x + size - eyeOffset - eyeSize;
                    eye2Y = y + size - eyeOffset - eyeSize;
                }

                this.ctx.fillStyle = '#000';
                this.ctx.beginPath();
                this.ctx.arc(eye1X + eyeSize/2, eye1Y + eyeSize/2, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.beginPath();
                this.ctx.arc(eye2X + eyeSize/2, eye2Y + eyeSize/2, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();

                this.ctx.fillStyle = '#fff';
                this.ctx.beginPath();
                this.ctx.arc(eye1X + eyeSize/3, eye1Y + eyeSize/3, eyeSize/3, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.beginPath();
                this.ctx.arc(eye2X + eyeSize/3, eye2Y + eyeSize/3, eyeSize/3, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
    }

    drawParticles() {
        this.particles.forEach(p => p.draw(this.ctx));
        this.sparkles.forEach(s => s.draw(this.ctx));
    }
}

// Start game when page loads
window.addEventListener('load', () => {
    new Game();
});
