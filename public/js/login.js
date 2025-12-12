document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    const token = localStorage.getItem('dentistToken');
    if (token) {
        window.location.href = 'crud.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    const submitButton = loginForm.querySelector('button[type="submit"]');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember-me').checked;

        // Validate inputs
        if (!email || !password) {
            showError('Por favor complete todos los campos');
            return;
        }

        if (!isValidEmail(email)) {
            showError('Por favor ingrese un email válido');
            return;
        }

        try {
            // Show loading state
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Iniciando sesión...';

            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Store auth data based on remember me choice
                const storage = rememberMe ? localStorage : sessionStorage;
                storage.setItem('dentistToken', data.token);
                storage.setItem('dentistName', `${data.dentist.nombre} ${data.dentist.apellido}`);
                storage.setItem('dentistId', data.dentist.id);
                storage.setItem('dentistEmail', data.dentist.email);

                showSuccess('¡Inicio de sesión exitoso!');
                window.location.href = 'crud.html';
            } else {
                throw new Error(data.error || 'Credenciales incorrectas');
            }
        } catch (error) {
            console.error('Error:', error);
            showError(error.message || 'Error al iniciar sesión');
        } finally {
            // Reset button state
            submitButton.disabled = false;
            submitButton.innerHTML = 'Iniciar Sesión';
        }
    });
});

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(message) {
    const errorDiv = document.getElementById('login-error');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    } else {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: message,
            confirmButtonText: 'Aceptar'
        });
    }
}

function showSuccess(message) {
    const successDiv = document.getElementById('login-success');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 2000);
    }
}

// Logout function for other pages to use
window.logout = function() {
    localStorage.removeItem('dentistToken');
    localStorage.removeItem('dentistName');
    localStorage.removeItem('dentistId');
    localStorage.removeItem('dentistEmail');
    sessionStorage.clear();
    window.location.href = 'login.html';
};