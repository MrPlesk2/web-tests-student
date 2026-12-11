import { BasePage } from './basePage.js';
import { photoPath } from '../helpers/advertisementData.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.title = this.form.getByPlaceholder('Придумайте название', { exact: true });
    this.description = this.form.getByPlaceholder('Опишите товар', { exact: true });
    this.price = this.form.locator('[data-marker="price-input"]');
    this.toggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantity = this.form.getByRole('spinbutton');
    this.photo = this.form.locator('[data-marker="photo-input"]');
    this.preview = this.form.getByRole('img', { name: 'New preview 1', exact: true });
    this.submitButton = this.form.getByRole('button', { name: 'Опубликовать', exact: true });
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fill({ title, description, price, quantity }) {
    await this.title.fill(title);
    await this.description.fill(description);
    await this.price.fill(String(price));
    await this.toggle.click();
    await this.quantity.fill(String(quantity));
    await this.photo.setInputFiles(photoPath);
    await this.preview.waitFor();
  }

  error(message) {
    return this.form.getByText(message, { exact: true });
  }

  async submit() {
    await this.submitButton.click();
  }
}
