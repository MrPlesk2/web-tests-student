import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenu = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
  }

  // Открывает попап входа с главной страницы.
  async openLogin() {
    await this.loginButton.click();
  }

  // Переходит в профиль через меню пользователя.
  async openProfile() {
    await this.userMenu.click();
    await this.profileLink.click();
  }
}
