import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
    this.myAdsHeading = page.getByRole('heading', { name: 'Мои объявления', exact: true });
    this.email = page.locator('main').getByText('Email:', { exact: true })
      .locator('..').locator('span').last();
  }

  async openMyAdvertisements() {
    await this.myAdsLink.click();
  }

  adTitle({ id, title }) {
    return this.page.locator(`[data-marker="my-ad-card"] a[href="/advertisements/${id}"]`)
      .getByRole('heading', { name: title, exact: true });
  }
}
