import { test, expect } from '../fixtures/recently-viewed.fixture.js';

class RecentlyViewedPage {
  constructor(page) {
    this.page = page;
    this.userMenu = page.locator('[data-marker="user-menu-button"]');
    this.historyLink = page.locator('[data-marker="recently-viewed-dropdown-link"]');
    this.clearButton = page.getByRole('button', { name: 'Очистить историю', exact: true });
    this.cards = page.locator('main a[href*="/advertisements/"]');
    this.emptyState = page.getByText(/история.*пуста|пока ничего не смотрели|вы ещё не смотрели объявления|вы еще не смотрели объявления|вы ещё ничего не смотрели|вы еще ничего не смотрели/i);
  }

  async open() {
    await this.userMenu.click();
    await this.historyLink.click();
  }

  cardFor(id) {
    return this.page.locator(`main a[href$="/advertisements/${id}"]`);
  }

  async clear(accept) {
    await this.clearButton.click();
    const confirmation = this.page.getByRole('dialog');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText(/очист/i);
    if (accept) {
      await confirmation.getByRole('button', { name: /очистить|подтвердить|да/i }).click();
    } else {
      await confirmation.getByRole('button', { name: /отмена|нет|cancel/i }).click();
    }
  }
}

async function openAdvertisement(page, id) {
  await page.goto(`/advertisements/${id}`);
  await expect(page).toHaveURL(new RegExp(`/advertisements/${id}(?:$|[?#])`));
}

async function expectHistoryEmpty(history) {
  await expect(history.cards).toHaveCount(0);
  await expect(history.emptyState).toBeVisible();
}

test('авторизованный пользователь видит объявление в истории после перезагрузки и открывает его', async ({ authedPage, recentlyViewedAds }) => {
  const [advertisement] = await recentlyViewedAds.create(1);
  const history = new RecentlyViewedPage(authedPage);

  // Arrange: открываем созданное для этого теста доступное объявление прямой ссылкой.
  await openAdvertisement(authedPage, advertisement.id);

  // Act: переходим к истории и перезагружаем её.
  await history.open();
  await expect(history.cardFor(advertisement.id)).toBeVisible();
  await authedPage.reload();

  // Assert: карточка сохранилась и ведёт на то же объявление.
  await expect(history.cardFor(advertisement.id)).toBeVisible();
  await history.cardFor(advertisement.id).click();
  await expect(authedPage).toHaveURL(new RegExp(`/advertisements/${advertisement.id}(?:$|[?#])`));
});

test('авторизованный пользователь очищает историю с подтверждением', async ({ authedPage, recentlyViewedAds }) => {
  const advertisements = await recentlyViewedAds.create(2);
  const history = new RecentlyViewedPage(authedPage);

  // Arrange: готовим историю из двух новых объявлений.
  for (const advertisement of advertisements) await openAdvertisement(authedPage, advertisement.id);
  await history.open();
  for (const advertisement of advertisements) await expect(history.cardFor(advertisement.id)).toBeVisible();

  // Act: отменяем очистку и убеждаемся, что история осталась.
  await history.clear(false);
  for (const advertisement of advertisements) await expect(history.cardFor(advertisement.id)).toBeVisible();

  // Act: подтверждаем очистку, затем перезагружаем раздел.
  await history.clear(true);
  await expectHistoryEmpty(history);
  await authedPage.reload();

  // Assert: после перезагрузки история остаётся пустой.
  await expectHistoryEmpty(history);
});

test('история авторизованного пользователя ограничена пятью объявлениями и не содержит дублей', async ({ authedPage, recentlyViewedAds }) => {
  const advertisements = await recentlyViewedAds.create(6);
  const history = new RecentlyViewedPage(authedPage);

  // Arrange: фикстура подготовила пустую историю для шести новых объявлений.
  // Act: последовательно открываем шесть разных объявлений.
  for (const advertisement of advertisements) await openAdvertisement(authedPage, advertisement.id);
  await history.open();

  // Assert: в истории не больше пяти карточек, все ссылки уникальны.
  await expect(history.cards).toHaveCount(5);
  const hrefs = await history.cards.evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
  expect(new Set(hrefs).size).toBe(hrefs.length);

  // Act: повторно открываем последнее объявление и возвращаемся в историю.
  const repeatedAdvertisement = advertisements.at(-1);
  await openAdvertisement(authedPage, repeatedAdvertisement.id);
  await history.open();

  // Assert: повторный просмотр не добавляет дубль и лимит не превышен.
  await expect(history.cards).toHaveCount(5);
  await expect(history.cardFor(repeatedAdvertisement.id)).toHaveCount(1);
  const updatedHrefs = await history.cards.evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
  expect(new Set(updatedHrefs).size).toBe(updatedHrefs.length);
});




