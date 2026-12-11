import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function addFromCatalog(catalog, ad) {
  await catalog.addToFavorites(ad);
  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
}

test('TEST-06. При первом посещении избранное гостя пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.empty).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('TEST-07. Гость добавляет объявление в избранное из каталога', async ({ page, advertisements }) => {
  const ad = await advertisements.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await catalog.openGuestFavorites();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.cardTitle(ad)).toBeVisible();
});

test('TEST-08. Объявление и выбранное сердечко сохраняются после обновления', async ({ page, advertisements }) => {
  const ad = await advertisements.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await catalog.openGuestFavorites();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.cardTitle(ad)).toBeVisible();
  await page.reload();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.cardTitle(ad)).toBeVisible();
  await expect(favorites.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
});

test('TEST-09. После удаления избранное пусто, а сердечко в каталоге снято', async ({ page, advertisements }) => {
  const ad = await advertisements.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await catalog.openGuestFavorites();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.cardTitle(ad)).toBeVisible();
  await favorites.toggleFavorite(ad.id);
  await expect(favorites.card(ad.id)).toHaveCount(0);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.empty).toBeVisible();

  await catalog.returnToCatalog();
  await catalog.search(ad.title);
  await expect(catalog.cardTitle(ad)).toBeVisible();
  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'false');
});

test('TEST-10. Очистка безрезультатного поиска возвращает оба избранных объявления', async ({ page, advertisements }) => {
  const ads = [await advertisements.create(), await advertisements.create()];
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);

  await test.step('Добавить оба собственных объявления из каталога', async () => {
    await catalog.open();
    for (const ad of ads) await addFromCatalog(catalog, ad);
    await catalog.openGuestFavorites();
    await expect(favorites.heading).toBeVisible();
    for (const ad of ads) await expect(favorites.cardTitle(ad)).toBeVisible();
  });

  await test.step('Отфильтровать обе карточки отсутствующим словом', async () => {
    await favorites.search(`НетСовпадений${randomUUID()}`);
    await expect(favorites.cards).toHaveCount(0);
    await expect(favorites.empty).toBeVisible();
  });

  await test.step('Очистить поиск и сверить ID, названия и выбранные сердечки', async () => {
    await favorites.search('');
    await expect(favorites.cards).toHaveCount(2);
    for (const ad of ads) {
      await expect(favorites.cardTitle(ad)).toBeVisible();
      await expect(favorites.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
    }
  });
});
