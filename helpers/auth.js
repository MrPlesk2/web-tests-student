import { baseURL } from '../configs/environment.js';

// Получает настоящую сессию TestBoard через API, не выводя пароль и токен.
export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error('Ошибка API-входа: HTTP ' + response.status());
  }
  const auth = await response.json();
  if (!auth.token || !auth.user?.email) {
    throw new Error('API-вход не вернул токен или email пользователя.');
  }
  return auth;
}

// Устанавливает сессию до загрузки приложения, включая его Zustand-хранилище.
export async function applyAuthToLocalStorage(page, auth) {
  const origin = new URL(baseURL).origin;
  await page.addInitScript(({ origin, token, user }) => {
    if (window.location.origin !== origin) return;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({
      state: { token, user },
      version: 0,
    }));
  }, { origin, token: auth.token, user: auth.user });
}
