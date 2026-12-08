import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { test as base, expect } from './auth.fixture.js';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';

const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));
const apiBase = '/api/v1';

export const test = base.extend({
  recentlyViewedAds: async ({ request, authedPage }, use, testInfo) => {
    const auth = await login(request, loadCredentials());
    const headers = { Authorization: `Bearer ${auth.token}` };
    const createdIds = [];
    const oldHistoryResponse = await request.get(`${apiBase}/recently-viewed`, { headers });
    if (!oldHistoryResponse.ok()) {
      throw new Error(`Не удалось сохранить исходную историю просмотров: HTTP ${oldHistoryResponse.status()}`);
    }
    const oldHistory = (await oldHistoryResponse.json()).items ?? [];

    const clearHistory = async () => {
      const response = await request.delete(`${apiBase}/recently-viewed`, { headers });
      if (!response.ok() && response.status() !== 204) {
        throw new Error(`Не удалось очистить историю просмотров: HTTP ${response.status()}`);
      }
    };

    const api = {
      create: async (count) => {
        const photo = await readFile(photoPath);
        const created = [];
        for (let index = 0; index < count; index += 1) {
          const suffix = `${testInfo.workerIndex}-${testInfo.retry}-${Date.now()}-${index}`;
          const response = await request.post(`${apiBase}/advertisement`, {
            headers,
            multipart: {
              title: `E2E recently viewed ${suffix}`,
              description: 'Temporary advertisement created by Playwright fixture.',
              price: '1234',
              quantity: '1',
              photos: {
                name: 'test-photo.png',
                mimeType: 'image/png',
                buffer: photo,
              },
            },
          });
          if (!response.ok()) {
            throw new Error(`Не удалось создать тестовое объявление: HTTP ${response.status()}`);
          }
          const advertisement = await response.json();
          if (!advertisement.id) {
            throw new Error('API создания объявления не вернул ID. Объявление нельзя безопасно очистить.');
          }
          if (advertisement.user_id !== auth.user.id) {
            throw new Error('Созданное объявление не принадлежит тестовому пользователю; очистка остановлена.');
          }
          createdIds.push(advertisement.id);
          created.push(advertisement);
        }
        return created;
      },
    };

    await clearHistory();
    try {
      await use(api);
    } finally {
      const cleanupErrors = [];
      // Удаляем только ID объявлений, созданных этим тестом и принадлежащих тестовому аккаунту.
      for (const id of [...createdIds].reverse()) {
        try {
          const response = await request.delete(`${apiBase}/advertisement`, {
            headers,
            params: { id },
          });
          if (!response.ok() && response.status() !== 404) {
            cleanupErrors.push(`Не удалось удалить тестовое объявление ${id}: HTTP ${response.status()}`);
          }
        } catch (error) {
          cleanupErrors.push(`Ошибка удаления объявления ${id}: ${error.message}`);
        }
      }

      try {
        // Удаляем просмотры теста, затем возвращаем историю, которая была до запуска.
        await clearHistory();
        for (const advertisement of [...oldHistory].reverse()) {
          try {
            const exists = await request.get(`${apiBase}/advertisement`, {
              params: { id: advertisement.id },
            });
            if (exists.status() === 404) continue;
            if (!exists.ok()) {
              cleanupErrors.push(`Не удалось проверить исходное объявление ${advertisement.id}: HTTP ${exists.status()}`);
              continue;
            }
            const response = await request.post(`${apiBase}/recently-viewed`, {
              headers,
              data: { advertisement_id: advertisement.id },
            });
            if (!response.ok() && response.status() !== 204) {
              cleanupErrors.push(`Не удалось восстановить историю для ${advertisement.id}: HTTP ${response.status()}`);
            }
          } catch (error) {
            cleanupErrors.push(`Ошибка восстановления истории для ${advertisement.id}: ${error.message}`);
          }
        }
      } catch (error) {
        cleanupErrors.push(`Ошибка очистки или восстановления истории: ${error.message}`);
      }

      if (cleanupErrors.length) {
        throw new AggregateError(cleanupErrors.map((message) => new Error(message)), cleanupErrors.join('\n'));
      }
    }
  },
});

export { expect };

