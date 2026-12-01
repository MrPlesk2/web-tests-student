import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    this.email = page.locator('main').getByText('Email:', { exact: true })
      .locator('..').locator('span').last();
  }
}
