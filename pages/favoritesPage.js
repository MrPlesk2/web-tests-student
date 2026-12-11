import { AdvertisementListPage } from './advertisementListPage.js';

export class FavoritesPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Избранное', exact: true });
    this.empty = page.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = page.getByRole('searchbox');
  }

  async open() {
    await super.open('/favorites');
  }
}
