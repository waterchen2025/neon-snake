/* ============================================================
   Snake Game Module
   Core game logic using HTML5 Canvas.
   ============================================================ */

const Game = (() => {
    // --- Constants ---
    const GRID_SIZE = 20;  // number of cells per axis
    const CELL_SIZE = 20;  // pixels per cell
    const BASE_SPEED = 150; // ms interval at speed level 1
    const SPEED_STEP = 12;  // ms decrease per speed level
    const POINTS = 10;  // points per food
    const SPEED_EVERY = 5;   // speed up every N foods

    // --- State ---
    let canvas, ctx;
    let snake, direction, nextDirection;
    let food;
    let score, speedLevel, foodEaten;
    let gameLoop = null;
    let isPaused = false;
    let isRunning = false;

    // Callbacks
    let onScoreUpdate = null;
    let onGameOver = null;

    // --- Colors ---
    const COLORS = {
        bg: '#050510',
        grid: 'rgba(0, 255, 136, 0.04)',
        snakeHead: '#00ff88',
        snakeBody: '#00cc6a',
        snakeGlow: 'rgba(0, 255, 136, 0.6)',
        food: '#ff00aa',
        foodGlow: 'rgba(255, 0, 170, 0.6)',
        foodInner: '#ff44cc'
    };

    /**
     * Initialize the game module.
     * @param {HTMLCanvasElement} canvasEl
     * @param {Object} callbacks - { onScoreUpdate(score, speed), onGameOver(score) }
     */
    function init(canvasEl, callbacks = {}) {
        canvas = canvasEl;
        ctx = canvas.getContext('2d');
        canvas.width = GRID_SIZE * CELL_SIZE;
        canvas.height = GRID_SIZE * CELL_SIZE;

        onScoreUpdate = callbacks.onScoreUpdate || (() => { });
        onGameOver = callbacks.onGameOver || (() => { });

        // Keyboard controls
        document.addEventListener('keydown', _handleKey);
    }

    /**
     * Start a new game.
     */
    function start() {
        // Reset state
        const mid = Math.floor(GRID_SIZE / 2);
        snake = [
            { x: mid, y: mid },
            { x: mid - 1, y: mid },
            { x: mid - 2, y: mid }
        ];
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        speedLevel = 1;
        foodEaten = 0;
        isPaused = false;
        isRunning = true;

        _spawnFood();
        onScoreUpdate(score, speedLevel);
        _startLoop();
    }

    /**
     * Toggle pause state.
     */
    function togglePause() {
        if (!isRunning) return;
        isPaused = !isPaused;
        if (isPaused) {
            _stopLoop();
        } else {
            _startLoop();
        }
        return isPaused;
    }

    /**
     * Stop the game entirely.
     */
    function stop() {
        isRunning = false;
        _stopLoop();
    }

    /**
     * Whether the game is currently running.
     */
    function running() {
        return isRunning;
    }

    /**
     * Whether the game is paused.
     */
    function paused() {
        return isPaused;
    }

    // --- Private methods ---

    function _startLoop() {
        _stopLoop();
        const interval = Math.max(BASE_SPEED - (speedLevel - 1) * SPEED_STEP, 50);
        gameLoop = setInterval(_tick, interval);
    }

    function _stopLoop() {
        if (gameLoop) {
            clearInterval(gameLoop);
            gameLoop = null;
        }
    }

    function _tick() {
        direction = { ...nextDirection };
        const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

        // Wall collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
            _endGame();
            return;
        }

        // Self collision
        if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
            _endGame();
            return;
        }

        snake.unshift(head);

        // Eat food?
        if (head.x === food.x && head.y === food.y) {
            score += POINTS;
            foodEaten++;

            // Speed up?
            if (foodEaten % SPEED_EVERY === 0) {
                speedLevel++;
                _stopLoop();
                _startLoop();
            }

            onScoreUpdate(score, speedLevel);
            _spawnFood();
        } else {
            snake.pop();
        }

        _draw();
    }

    function _endGame() {
        stop();
        _draw();
        onGameOver(score);
    }

    function _spawnFood() {
        const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
        let pos;
        do {
            pos = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE)
            };
        } while (occupied.has(`${pos.x},${pos.y}`));
        food = pos;
    }

    function _draw() {
        // Background
        ctx.fillStyle = COLORS.bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Grid lines
        ctx.strokeStyle = COLORS.grid;
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= GRID_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL_SIZE, 0);
            ctx.lineTo(i * CELL_SIZE, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * CELL_SIZE);
            ctx.lineTo(canvas.width, i * CELL_SIZE);
            ctx.stroke();
        }

        // Food — glowing circle
        ctx.save();
        ctx.shadowColor = COLORS.foodGlow;
        ctx.shadowBlur = 15;
        ctx.fillStyle = COLORS.food;
        ctx.beginPath();
        ctx.arc(
            food.x * CELL_SIZE + CELL_SIZE / 2,
            food.y * CELL_SIZE + CELL_SIZE / 2,
            CELL_SIZE / 2 - 2, 0, Math.PI * 2
        );
        ctx.fill();
        // Inner highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = COLORS.foodInner;
        ctx.beginPath();
        ctx.arc(
            food.x * CELL_SIZE + CELL_SIZE / 2,
            food.y * CELL_SIZE + CELL_SIZE / 2,
            CELL_SIZE / 4 - 1, 0, Math.PI * 2
        );
        ctx.fill();
        ctx.restore();

        // Snake
        snake.forEach((seg, i) => {
            const x = seg.x * CELL_SIZE;
            const y = seg.y * CELL_SIZE;
            const pad = 1;

            ctx.save();
            if (i === 0) {
                // Head — brighter with glow
                ctx.shadowColor = COLORS.snakeGlow;
                ctx.shadowBlur = 12;
                ctx.fillStyle = COLORS.snakeHead;
            } else {
                // Body — gradient fade
                const alpha = 1 - (i / snake.length) * 0.5;
                ctx.fillStyle = `rgba(0, 204, 106, ${alpha})`;
            }
            _roundRect(ctx, x + pad, y + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, 4);
            ctx.fill();
            ctx.restore();
        });

        // Eyes on the head
        if (snake.length > 0) {
            const head = snake[0];
            const cx = head.x * CELL_SIZE + CELL_SIZE / 2;
            const cy = head.y * CELL_SIZE + CELL_SIZE / 2;
            const eyeOffset = 4;
            const eyeR = 2;

            let e1x, e1y, e2x, e2y;
            if (direction.x === 1) {
                e1x = cx + eyeOffset; e1y = cy - eyeOffset;
                e2x = cx + eyeOffset; e2y = cy + eyeOffset;
            } else if (direction.x === -1) {
                e1x = cx - eyeOffset; e1y = cy - eyeOffset;
                e2x = cx - eyeOffset; e2y = cy + eyeOffset;
            } else if (direction.y === -1) {
                e1x = cx - eyeOffset; e1y = cy - eyeOffset;
                e2x = cx + eyeOffset; e2y = cy - eyeOffset;
            } else {
                e1x = cx - eyeOffset; e1y = cy + eyeOffset;
                e2x = cx + eyeOffset; e2y = cy + eyeOffset;
            }

            ctx.fillStyle = '#0a0a1a';
            ctx.beginPath(); ctx.arc(e1x, e1y, eyeR, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(e2x, e2y, eyeR, 0, Math.PI * 2); ctx.fill();
        }
    }

    /**
     * Draw a rounded rectangle path.
     */
    function _roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function _handleKey(e) {
        if (!isRunning) return;

        // Pause toggle
        if (e.key === ' ' || e.code === 'Space') {
            e.preventDefault();
            togglePause();
            return;
        }

        if (isPaused) return;

        // Direction — prevent 180° reversal
        switch (e.key) {
            case 'ArrowUp': case 'w': case 'W':
                if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
                break;
            case 'ArrowDown': case 's': case 'S':
                if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
                break;
            case 'ArrowLeft': case 'a': case 'A':
                if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
                break;
            case 'ArrowRight': case 'd': case 'D':
                if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
                break;
        }
    }

    return { init, start, stop, togglePause, running, paused };
})();
