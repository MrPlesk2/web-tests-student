import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.popup = page.locator('[data-marker="login-modal"]');
    this.submitButton = this.popup.locator('[data-marker="login-submit-button"]');
    this.emailError = this.popup.locator('[data-marker="email-error"]');
    this.passwordError = this.popup.locator('[data-marker="password-error"]');
    this.registrationLink = this.popup.locator('[data-marker="login-modal-register-link"]');
  }

  // Отправляет форму, сохраняя проверку результата в тесте.
  async submit() {
    await this.submitButton.click();
  }

  // Открывает страницу регистрации из попапа.
  async openRegistration() {
    await this.registrationLink.click();
  }
}
