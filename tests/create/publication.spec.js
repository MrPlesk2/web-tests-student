import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisementData.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';

test('TEST-01. Продавец публикует объявление и находит его в профиле и каталоге', async ({ authedPage, watchPublication }) => {
  const data = advertisementData();
  const form = new CreateAdvertisementPage(authedPage);
  const catalog = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const detail = new AdvertisementPage(authedPage);

  const ad = await test.step('Опубликовать через форму и получить ID из ответа', async () => {
    await form.open();
    await form.fill(data);
    const publication = watchPublication(data.title);
    await form.submit();
    const created = await publication.created();
    await expect(authedPage).toHaveURL(url => url.pathname === '/my/advertisements');
    return { id: created.id, title: data.title };
  });

  await test.step('Найти публикацию в своих объявлениях через профиль', async () => {
    await catalog.openProfile();
    await expect(profile.heading).toBeVisible();
    await profile.openMyAdvertisements();
    await expect(profile.myAdsHeading).toBeVisible();
    await expect(profile.adTitle(ad)).toBeVisible();
  });

  await test.step('Найти точное название в каталоге и открыть карточку', async () => {
    await catalog.returnToCatalog();
    await catalog.search(data.title);
    await expect(catalog.cards, 'По полному уникальному названию ожидается одна карточка').toHaveCount(1);
    const title = catalog.cardTitle(ad);
    await expect(title).toBeVisible();
    await title.click();
  });

  await test.step('Сверить опубликованные поля и загрузку фотографии', async () => {
    await expect(authedPage).toHaveURL(url => url.pathname === `/advertisements/${ad.id}`);
    await expect(detail.title).toHaveText(data.title);
    await expect(detail.description).toHaveText(data.description);
    await expect(detail.price).toHaveText(`${data.price.toLocaleString('ru-RU')} ₽`);
    await expect(detail.quantity).toHaveText(`В наличии ${data.quantity} шт.`);
    const photo = detail.photo(data.title);
    await expect(photo).toBeVisible();
    await expect(photo).toHaveJSProperty('complete', true);
    await expect.poll(() => photo.evaluate(img => img.naturalWidth), {
      message: 'У опубликованной фотографии должна быть ненулевая ширина',
    }).toBeGreaterThan(0);
  });
});

test('TEST-02. Пустая форма показывает три обязательных поля', async ({ authedPage, watchPublication }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  const publication = watchPublication('');
  await form.submit();
  await expect(form.form).toBeVisible();
  for (const message of ['Введите название объявления', 'Добавьте описание', 'Загрузите хотя бы одну фотографию']) {
    await expect(form.error(message)).toBeVisible();
  }
  expect(publication.count(), 'Пустая форма отправила запрос создания').toBe(0);
});

async function expectLimitValidation(form, watchPublication, data, message) {
  await form.open();
  await form.fill(data);
  const previewSource = await form.preview.getAttribute('src');
  const publication = watchPublication(data.title);
  await form.submit();

  await expect(form.error(message)).toBeVisible();
  await expect(form.form).toBeVisible();
  await expect(form.title).toHaveValue(data.title);
  await expect(form.description).toHaveValue(data.description);
  await expect(form.price).toHaveValue(String(data.price));
  // Форма показывает доступный для ввода spinbutton только при включённом переключателе.
  await expect(form.toggle).toHaveClass(/\bbg-gray-900\b/);
  await expect(form.quantity).toBeVisible();
  await expect(form.quantity).toBeEnabled();
  await expect(form.quantity).toHaveValue(String(data.quantity));
  await expect(form.preview).toBeVisible();
  await expect(form.preview).toHaveAttribute('src', previewSource);
  expect(publication.count(), 'Клиентская валидация должна остановить POST создания').toBe(0);
}

test('TEST-03. Цена выше 1 000 000 ₽ блокирует публикацию и сохраняет форму', async ({ authedPage, watchPublication }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await expectLimitValidation(form, watchPublication, advertisementData({ price: 1_000_001 }),
    'Цена не должна превышать 1 000 000 ₽');
});

test('TEST-04. Количество больше 100 блокирует публикацию и сохраняет форму', async ({ authedPage, watchPublication }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await expectLimitValidation(form, watchPublication, advertisementData({ quantity: 101 }),
    'Количество не должно превышать 100');
});

test('TEST-05. Гость переходит со страницы создания на страницу входа', async ({ page }) => {
  await new CreateAdvertisementPage(page).open();
  await expect(page).toHaveURL(url => url.pathname === '/auth/login');
  await expect(page.getByRole('heading', { name: 'Вход в аккаунт', exact: true })).toBeVisible();
});
