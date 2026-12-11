import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { MainPage } from '../pages/mainPage.js';

export const test = base.extend({
  sellerSession: async ({ request }, use) => {
    const credentials = loadCredentials();
    const auth = await login(request, credentials);
    if (!auth.user.id || auth.user.email.toLowerCase() !== credentials.email.toLowerCase()) {
      throw new Error('API не подтвердил личность учебного продавца.');
    }
    await use(auth);
  },

  authedPage: async ({ page, sellerSession }, use) => {
    await applyAuthToLocalStorage(page, sellerSession);
    await new MainPage(page).open();
    await use(page);
  },
});

export { expect };
