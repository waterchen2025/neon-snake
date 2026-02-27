/* ============================================================
   App Module — Entry Point
   Handles page routing, module init, background particles,
   and coordinates the auth / game / scoreboard flow.
   ============================================================ */

(() => {
    // --- DOM refs ---
    const authPage = document.getElementById('auth-page');
    const gamePage = document.getElementById('game-page');
    const displayUser = document.getElementById('display-username');
    const canvas = document.getElementById('game-canvas');

    const overlay = document.getElementById('game-overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayMsg = document.getElementById('overlay-message');
    const overlayBtn = document.getElementById('overlay-btn');

    const currentScoreEl = document.getElementById('current-score');
    const bestScoreEl = document.getElementById('best-score');
    const currentSpeedEl = document.getElementById('current-speed');

    let currentUser = null;

    // ================================================
    // Page Routing
    // ================================================

    function showAuthPage() {
        authPage.classList.remove('hidden');
        gamePage.classList.add('hidden');
        Game.stop();
    }

    function showGamePage(username) {
        currentUser = username;
        authPage.classList.add('hidden');
        gamePage.classList.remove('hidden');
        displayUser.textContent = username;

        // Init scoreboard
        Scoreboard.refresh(username);
        Scoreboard.updateBestScore(username);

        // Reset HUD
        currentScoreEl.textContent = '0';
        currentSpeedEl.textContent = '1';

        // Show start overlay
        _showOverlay('准备开始', '按 <kbd>Space</kbd> 或点击开始', '开始游戏');
    }

    // ================================================
    // Overlay Helpers
    // ================================================

    function _showOverlay(title, message, btnText) {
        overlay.classList.remove('hidden');
        overlayTitle.textContent = '';
        overlayMsg.innerHTML = '';

        // Build content
        const content = document.getElementById('overlay-content');
        content.innerHTML = `
      <h2>${title}</h2>
      <p>${message}</p>
      ${btnText ? `<button id="overlay-btn" class="btn btn-primary btn-glow">${btnText}</button>` : ''}
    `;

        const btn = document.getElementById('overlay-btn');
        if (btn) {
            btn.addEventListener('click', _onOverlayAction);
        }
    }

    function _hideOverlay() {
        overlay.classList.add('hidden');
    }

    function _onOverlayAction() {
        if (Game.running() && Game.paused()) {
            Game.togglePause();
            _hideOverlay();
        } else if (!Game.running()) {
            _hideOverlay();
            Game.start();
        }
    }

    // ================================================
    // Game Callbacks
    // ================================================

    function _onScoreUpdate(score, speed) {
        currentScoreEl.textContent = score;
        currentSpeedEl.textContent = speed;
    }

    function _onGameOver(finalScore) {
        // Add shake and flash effect
        const canvasWrapper = canvas.closest('.canvas-wrapper');
        if (canvasWrapper) {
            canvasWrapper.classList.remove('shake', 'flash-red');
            void canvasWrapper.offsetWidth; // Trigger reflow
            canvasWrapper.classList.add('shake', 'flash-red');
        }

        // Save score
        Storage.saveScore(currentUser, finalScore);
        Scoreboard.refresh(currentUser);
        Scoreboard.updateBestScore(currentUser);

        // Show game-over overlay
        const content = document.getElementById('overlay-content');
        overlay.classList.remove('hidden');
        content.innerHTML = `
      <h2>游戏结束</h2>
      <div class="final-score">${finalScore}</div>
      <p>按 <kbd>Space</kbd> 或点击重新开始</p>
      <button id="overlay-btn" class="btn btn-primary btn-glow">再来一局</button>
    `;
        const btn = document.getElementById('overlay-btn');
        if (btn) {
            btn.addEventListener('click', _onOverlayAction);
        }
    }

    // ================================================
    // Space key to start / restart from overlay
    // ================================================

    document.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.code === 'Space') && !overlay.classList.contains('hidden')) {
            e.preventDefault();
            _onOverlayAction();
        }
    });

    // ================================================
    // Background Particles (login page)
    // ================================================

    function _initParticles() {
        const pCanvas = document.getElementById('bg-particles');
        if (!pCanvas) return;
        const pCtx = pCanvas.getContext('2d');
        let particles = [];
        const PARTICLE_COUNT = 60;

        function resize() {
            pCanvas.width = window.innerWidth;
            pCanvas.height = window.innerHeight;
        }

        function createParticles() {
            particles = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                particles.push({
                    x: Math.random() * pCanvas.width,
                    y: Math.random() * pCanvas.height,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    r: Math.random() * 2 + 0.5,
                    alpha: Math.random() * 0.4 + 0.1,
                    color: Math.random() > 0.5 ? '0,255,136' : '0,212,255'
                });
            }
        }

        function draw() {
            pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);

            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around
                if (p.x < 0) p.x = pCanvas.width;
                if (p.x > pCanvas.width) p.x = 0;
                if (p.y < 0) p.y = pCanvas.height;
                if (p.y > pCanvas.height) p.y = 0;

                pCtx.beginPath();
                pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                pCtx.fillStyle = `rgba(${p.color},${p.alpha})`;
                pCtx.fill();
            });

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        pCtx.strokeStyle = `rgba(0,255,136,${0.06 * (1 - dist / 120)})`;
                        pCtx.lineWidth = 0.5;
                        pCtx.beginPath();
                        pCtx.moveTo(particles[i].x, particles[i].y);
                        pCtx.lineTo(particles[j].x, particles[j].y);
                        pCtx.stroke();
                    }
                }
            }

            requestAnimationFrame(draw);
        }

        resize();
        createParticles();
        draw();
        window.addEventListener('resize', () => {
            resize();
            createParticles();
        });
    }

    // ================================================
    // Initialization
    // ================================================

    function main() {
        // Init background particles
        _initParticles();

        // Init game engine
        Game.init(canvas, {
            onScoreUpdate: _onScoreUpdate,
            onGameOver: _onGameOver
        });

        // Init auth
        Auth.init(
            // onLoginSuccess
            (username) => showGamePage(username),
            // onLogout
            () => showAuthPage()
        );

        // Check for existing session (auto-login)
        const session = Storage.getSession();
        if (session && Storage.userExists(session)) {
            showGamePage(session);
        } else {
            showAuthPage();
        }
    }

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', main);
    } else {
        main();
    }
})();
