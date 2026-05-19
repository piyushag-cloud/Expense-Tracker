document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginSection = document.getElementById('login-section');
    const signupSection = document.getElementById('signup-section');
    const showSignupLink = document.getElementById('show-signup');
    const showLoginLink = document.getElementById('show-login');

    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    const signupUsernameInput = document.getElementById('signup-username');
    const signupPasswordInput = document.getElementById('signup-password');
    const confirmPasswordInput = document.getElementById('confirm-password');

    if (showSignupLink) {
        showSignupLink.addEventListener('click', function (e) {
            e.preventDefault();
            loginSection.style.display = 'none';
            signupSection.style.display = 'block';
        });
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', function (e) {
            e.preventDefault();
            signupSection.style.display = 'none';
            loginSection.style.display = 'block';
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const username = signupUsernameInput.value.trim();
            const password = signupPasswordInput.value.trim();
            const confirmPassword = confirmPasswordInput.value.trim();

            if (!username || !password || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }

            if (password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];

            if (users.find(user => user.username === username)) {
                alert('Username already exists');
                return;
            }

            users.push({ username, password });
            localStorage.setItem('users', JSON.stringify(users));

            alert('Registration successful! Please login.');

            signupSection.style.display = 'none';
            loginSection.style.display = 'block';

            signupForm.reset();
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();

            const users = JSON.parse(localStorage.getItem('users')) || [];

            const user = users.find(function (u) {
                return u.username === username && u.password === password;
            });

            if (user) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('currentUser', username);

                window.location.href = 'index.html';
            } else {
                alert('Invalid credentials. Please sign up first.');
            }
        });
    }

});