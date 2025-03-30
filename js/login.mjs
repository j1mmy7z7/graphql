export function renderLoginPage(errorMessage = '') {
    return `
      <div class="login-container">
        <form class="login-form" id="loginForm">
          <h2>Login</h2>
          ${errorMessage ? `<div class="error-message">${errorMessage}</div>` : ''}
          <div class="form-group">
            <label for="username">Username or email </label>
            <input type="text" id="username" name="username" required>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" required>
          </div>
          <button type="submit">Login</button>
        </form>
      </div>
    `;
  }