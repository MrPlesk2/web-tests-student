import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange: гостевая страница с открытой пустой формой.
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();
  await mainPage.openLogin();

  // Act: отправка формы без заполнения полей.
  await loginPopup.submit();

  // Assert: обе обязательные ошибки отображаются в попапе.
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API открывает профиль с email из .env', async ({ authedPage }) => {
  // Arrange: фикстура выполнила API-вход и подготовила страницу текущего теста.
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  // Act: переход в профиль именно через пользовательское меню.
  await mainPage.openProfile();

  // Assert: открыт профиль и показан email настроенного учебного аккаунта.
  await expect(authedPage).toHaveURL(new URL('/my/profile', authedPage.url()).href);
  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email).toHaveText(email);
});
