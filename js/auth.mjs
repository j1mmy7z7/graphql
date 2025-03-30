export async function authorize(username, password) {
  const url = `https://learn.zone01kisumu.ke/api/auth/signin`;
  try {
      const response = await fetch(url, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              'Authorization': `Basic ${btoa(username + ':' + password)}`
          },
          body: JSON.stringify({ username, password })
      });

      if (response.status === 200) {
          const data = await response.json();
          localStorage.setItem('authToken', data);
          return { success: true, token: data };
      } else {
          const error = await response.json();
          return { success: false, error: 'Invalid credentials' };
      }
  } catch (error) {
      console.error(error);
      return { success: false, error: 'Network error' };
  }
}

export function logout() {
  localStorage.removeItem('authToken');
  window.location.reload();
}

export function checkAuth() {
  return localStorage.getItem('authToken');
}