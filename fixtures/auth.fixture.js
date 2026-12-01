import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { MainPage } from '../pages/mainPage.js';

export const test = base.extend({
  // Готовит авторизованную страницу в отдельном контексте текущего теста.
  authedPage: async ({ request, page }, use) => {
    const auth = await login(request, loadCredentials());
    await applyAuthToLocalStorage(page, auth);
    await new MainPage(page).open();
    await use(page);
  },
});

export { expect };
