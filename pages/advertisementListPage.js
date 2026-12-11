import { BasePage } from './basePage.js';

export class AdvertisementListPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  card(id) {
    const link = this.page.locator(`a[href="/advertisements/${id}"]`);
    return this.cards.filter({ has: link });
  }

  cardTitle({ id, title }) {
    return this.card(id).getByRole('heading', { name: title, exact: true });
  }

  heart(id) {
    return this.card(id).locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite(id) {
    await this.heart(id).click();
  }

  async search(title) {
    await this.searchInput.fill(title);
  }
}
