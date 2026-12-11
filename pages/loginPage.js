import { BasePage } from './basePage.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('main').getByRole('heading', { level: 1 });
  }
}
