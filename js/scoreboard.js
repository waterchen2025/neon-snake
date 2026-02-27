/* ============================================================
   Scoreboard Module
   Renders score history, leaderboard, and login history
   in the sidebar panels.
   ============================================================ */

const Scoreboard = (() => {
    const scoreHistoryEl = document.getElementById('score-history');
    const leaderboardEl = document.getElementById('leaderboard');
    const loginHistoryEl = document.getElementById('login-history');

    /**
     * Refresh all sidebar panels for the given user.
     */
    function refresh(username) {
        _renderScoreHistory(username);
        _renderLeaderboard();
        _renderLoginHistory(username);
    }

    /**
     * Update the best score HUD element.
     */
    function updateBestScore(username) {
        const best = Storage.getBestScore(username);
        const el = document.getElementById('best-score');
        if (el) el.textContent = best;
    }

    // --- Private renderers ---

    function _renderScoreHistory(username) {
        const scores = Storage.getScores(username);
        if (scores.length === 0) {
            scoreHistoryEl.innerHTML = '<p class="empty-hint">暂无游戏记录</p>';
            return;
        }

        // Show latest 15
        const html = scores.slice(0, 15).map(s => {
            const time = _formatTime(s.timestamp);
            return `
        <div class="score-row">
          <span class="score">${s.score}</span>
          <span class="time">${time}</span>
        </div>`;
        }).join('');
        scoreHistoryEl.innerHTML = html;
    }

    function _renderLeaderboard() {
        const board = Storage.getLeaderboard();
        if (board.length === 0) {
            leaderboardEl.innerHTML = '<p class="empty-hint">暂无排行数据</p>';
            return;
        }

        const html = board.map((entry, i) => {
            const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
            const rankLabel = `#${i + 1}`;
            return `
        <div class="score-row">
          <span class="rank ${rankClass}">${rankLabel}</span>
          <span class="name">${_escapeHtml(entry.username)}</span>
          <span class="score">${entry.bestScore}</span>
        </div>`;
        }).join('');
        leaderboardEl.innerHTML = html;
    }

    function _renderLoginHistory(username) {
        const history = Storage.getLoginHistory(username);
        if (history.length === 0) {
            loginHistoryEl.innerHTML = '<p class="empty-hint">暂无登录记录</p>';
            return;
        }

        // Show latest 10
        const html = history.slice(0, 10).map(ts => {
            return `<div class="login-row">🟢 ${_formatTime(ts)}</div>`;
        }).join('');
        loginHistoryEl.innerHTML = html;
    }

    // --- Helpers ---

    function _formatTime(isoString) {
        const d = new Date(isoString);
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hour = String(d.getHours()).padStart(2, '0');
        const minute = String(d.getMinutes()).padStart(2, '0');
        return `${month}-${day} ${hour}:${minute}`;
    }

    function _escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    return { refresh, updateBestScore };
})();
