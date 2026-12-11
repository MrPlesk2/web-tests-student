import { AdvertisementListPage } from './advertisementListPage.js';

export class MainPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenu = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.searchInput = page.getByPlaceholder('Что ищем?', { exact: true });
    this.guestFavoritesLink = page.locator('[data-marker="favorites-link-guest"]');
    this.logo = page.getByRole('banner').getByRole('link', { name: 'Logo TestBoard', exact: true });
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenu.click();
    await this.profileLink.click();
  }

  async returnToCatalog() {
    await this.logo.click();
  }

  async openAdvertisement(ad) {
    await this.cardTitle(ad).click();
  }

  async addToFavorites(ad) {
    await this.search(ad.title);
    await this.toggleFavorite(ad.id);
  }

  async openGuestFavorites() {
    await this.guestFavoritesLink.click();
  }
}
