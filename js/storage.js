/* ============================================================
   Storage Module
   Encapsulates all localStorage operations for user data,
   sessions, scores, and login history.
   ============================================================ */

const Storage = (() => {
    const STORE_KEY = 'neon_snake_data';

    // ---- Internal helpers ----

    /**
     * Load the entire data store from localStorage.
     * @returns {Object} The parsed data object.
     */
    function _load() {
        try {
            const raw = localStorage.getItem(STORE_KEY);
            return raw ? JSON.parse(raw) : { users: {}, currentSession: null };
        } catch {
            return { users: {}, currentSession: null };
        }
    }

    /**
     * Persist the entire data store to localStorage.
     * @param {Object} data - The data to save.
     */
    function _save(data) {
        localStorage.setItem(STORE_KEY, JSON.stringify(data));
    }

    /**
     * Hash a password string using SHA-256 (returns hex string).
     * Uses the Web Crypto API.
     * @param {string} password
     * @returns {Promise<string>}
     */
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // ---- Public API ----

    /**
     * Check if a username already exists.
     */
    function userExists(username) {
        const data = _load();
        return !!data.users[username];
    }

    /**
     * Save a new user with a hashed password.
     */
    function saveUser(username, passwordHash) {
        const data = _load();
        data.users[username] = {
            passwordHash,
            loginHistory: [],
            scores: []
        };
        _save(data);
    }

    /**
     * Validate credentials. Returns true if match.
     */
    function validateUser(username, passwordHash) {
        const data = _load();
        const user = data.users[username];
        return user && user.passwordHash === passwordHash;
    }

    /**
     * Set the current session (logged-in user).
     */
    function setSession(username) {
        const data = _load();
        data.currentSession = username;
        _save(data);
    }

    /**
     * Get the current session username, or null.
     */
    function getSession() {
        const data = _load();
        return data.currentSession || null;
    }

    /**
     * Clear the current session (logout).
     */
    function clearSession() {
        const data = _load();
        data.currentSession = null;
        _save(data);
    }

    /**
     * Record a login timestamp for the given user.
     */
    function logLoginTime(username) {
        const data = _load();
        if (!data.users[username]) return;
        data.users[username].loginHistory.push(new Date().toISOString());
        // Keep only last 20 entries
        if (data.users[username].loginHistory.length > 20) {
            data.users[username].loginHistory =
                data.users[username].loginHistory.slice(-20);
        }
        _save(data);
    }

    /**
     * Save a game score for the given user.
     */
    function saveScore(username, score) {
        const data = _load();
        if (!data.users[username]) return;
        data.users[username].scores.push({
            score,
            timestamp: new Date().toISOString()
        });
        // Keep only last 50 scores
        if (data.users[username].scores.length > 50) {
            data.users[username].scores =
                data.users[username].scores.slice(-50);
        }
        _save(data);
    }

    /**
     * Get score history for a user (newest first).
     */
    function getScores(username) {
        const data = _load();
        const user = data.users[username];
        if (!user) return [];
        return [...user.scores].reverse();
    }

    /**
     * Get the user's best score.
     */
    function getBestScore(username) {
        const data = _load();
        const user = data.users[username];
        if (!user || user.scores.length === 0) return 0;
        return Math.max(...user.scores.map(s => s.score));
    }

    /**
     * Get login history for a user (newest first).
     */
    function getLoginHistory(username) {
        const data = _load();
        const user = data.users[username];
        if (!user) return [];
        return [...user.loginHistory].reverse();
    }

    /**
     * Get global leaderboard: top 10 users by best score.
     */
    function getLeaderboard() {
        const data = _load();
        const entries = [];
        for (const [username, userData] of Object.entries(data.users)) {
            if (userData.scores.length > 0) {
                const bestScore = Math.max(...userData.scores.map(s => s.score));
                entries.push({ username, bestScore });
            }
        }
        entries.sort((a, b) => b.bestScore - a.bestScore);
        return entries.slice(0, 10);
    }

    return {
        hashPassword,
        userExists,
        saveUser,
        validateUser,
        setSession,
        getSession,
        clearSession,
        logLoginTime,
        saveScore,
        getScores,
        getBestScore,
        getLoginHistory,
        getLeaderboard
    };
})();
