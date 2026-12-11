import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.detail = page.locator('[data-marker="ad-detail-page"]');
    this.title = this.detail.getByRole('heading', { level: 1 });
    this.description = this.detail.locator('[data-marker="ad-description"]');
    this.price = this.detail.locator('[data-marker="ad-price"]');
    this.quantity = this.detail.locator('[data-marker="ad-quantity"]');
  }

  photo(title) {
    return this.detail.getByRole('img', { name: `${title} - фото 1`, exact: true });
  }
}
