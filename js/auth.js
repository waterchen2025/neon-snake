/* ============================================================
   Auth Module
   Handles user registration, login, logout, and form toggling.
   ============================================================ */

const Auth = (() => {
    // DOM references
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterEl = document.getElementById('show-register');
    const showLoginEl = document.getElementById('show-login');

    const loginUsername = document.getElementById('login-username');
    const loginPassword = document.getElementById('login-password');
    const loginError = document.getElementById('login-error');

    const regUsername = document.getElementById('register-username');
    const regPassword = document.getElementById('register-password');
    const regConfirm = document.getElementById('register-confirm');
    const regError = document.getElementById('register-error');
    const regSuccess = document.getElementById('register-success');

    const logoutBtn = document.getElementById('logout-btn');

    /**
     * Initialize event listeners.
     * @param {Function} onLoginSuccess - Called with (username) after successful login.
     * @param {Function} onLogout - Called when user logs out.
     */
    function init(onLoginSuccess, onLogout) {
        // Toggle between login / register forms
        showRegisterEl.addEventListener('click', (e) => {
            e.preventDefault();
            _clearMessages();
            loginForm.classList.remove('active');
            registerForm.classList.add('active');
        });

        showLoginEl.addEventListener('click', (e) => {
            e.preventDefault();
            _clearMessages();
            registerForm.classList.remove('active');
            loginForm.classList.add('active');
        });

        // Login submit
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            _clearMessages();

            const username = loginUsername.value.trim();
            const password = loginPassword.value;

            if (!username || !password) {
                loginError.textContent = '请填写所有字段';
                return;
            }

            if (!Storage.userExists(username)) {
                loginError.textContent = '用户名不存在';
                return;
            }

            const hash = await Storage.hashPassword(password);
            if (!Storage.validateUser(username, hash)) {
                loginError.textContent = '密码错误';
                return;
            }

            // Login success
            Storage.setSession(username);
            Storage.logLoginTime(username);
            loginForm.reset();
            onLoginSuccess(username);
        });

        // Register submit
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            _clearMessages();

            const username = regUsername.value.trim();
            const password = regPassword.value;
            const confirm = regConfirm.value;

            if (!username || !password || !confirm) {
                regError.textContent = '请填写所有字段';
                return;
            }

            if (username.length < 3 || username.length > 16) {
                regError.textContent = '用户名需要 3-16 个字符';
                return;
            }

            if (password.length < 6) {
                regError.textContent = '密码至少需要 6 位';
                return;
            }

            if (password !== confirm) {
                regError.textContent = '两次密码不一致';
                return;
            }

            if (Storage.userExists(username)) {
                regError.textContent = '该用户名已被使用';
                return;
            }

            const hash = await Storage.hashPassword(password);
            Storage.saveUser(username, hash);

            regSuccess.textContent = '注册成功！请登录';
            registerForm.reset();

            // Auto-switch to login after short delay
            setTimeout(() => {
                _clearMessages();
                registerForm.classList.remove('active');
                loginForm.classList.add('active');
            }, 1500);
        });

        // Logout
        logoutBtn.addEventListener('click', () => {
            Storage.clearSession();
            onLogout();
        });
    }

    /**
     * Clear all error/success messages.
     */
    function _clearMessages() {
        loginError.textContent = '';
        regError.textContent = '';
        regSuccess.textContent = '';
    }

    return { init };
})();
