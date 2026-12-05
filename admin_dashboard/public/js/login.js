document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const errorAlert = document.getElementById('error-alert');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorAlert.style.display = 'none';

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Successful login, server should have set cookie
        window.location.href = 'admin.html';
      } else {
        // Show error message
        errorAlert.innerText = data.error || 'Username atau password salah!';
        errorAlert.style.display = 'block';
      }
    } catch (err) {
      console.error('Error during login:', err);
      errorAlert.innerText = 'Gagal menghubungi server. Silakan coba lagi.';
      errorAlert.style.display = 'block';
    }
  });
});
