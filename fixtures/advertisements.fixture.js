import { test as base, expect } from './auth.fixture.js';
import { AdvertisementApi, isCreationRequest } from '../helpers/advertisements.js';
import { advertisementData } from '../helpers/advertisementData.js';

export const test = base.extend({
  advertisements: async ({ request, sellerSession }, use) => {
    const api = new AdvertisementApi(request, sellerSession);
    const createdIds = new Set();
    function register(ad, title) {
      if (!ad?.id) throw new Error('Ответ создания объявления не содержит ID для очистки.');
      if (ad.user_id !== sellerSession.user.id) {
        throw new Error(`Объявление ${ad.id} не зарегистрировано для удаления: ответ создания не подтверждает продавца.`);
      }
      createdIds.add(ad.id);
      if (ad.title !== title) {
        throw new Error(`Название объявления ${ad.id}: ожидалось ${JSON.stringify(title)}, получено ${JSON.stringify(ad.title)}.`);
      }
      return ad;
    }
    try {
      await use({
        register,
        create: async (data = advertisementData()) => register(await api.create(data), data.title),
      });
    } finally {
      const errors = [];
      for (const id of createdIds) {
        try {
          await api.removeCreated(id);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) throw new AggregateError(errors, errors.map(e => e.message).join('\n'));
    }
  },

  // Считаем запросы в момент отправки. Любой успешный POST, даже в негативном
  // сценарии, регистрируется до завершения фикстуры и последующей очистки.
  watchPublication: async ({ authedPage, advertisements }, use) => {
    const pending = [];
    const listeners = [];

    async function readCreated(request, title) {
      const response = await request.response();
      if (!response?.ok()) throw new Error(`UI-публикация: ${response?.status() ?? 'нет ответа'}`);
      return advertisements.register(await response.json(), title);
    }

    function watch(title) {
      const firstCreation = Promise.withResolvers();
      let count = 0;
      function onRequest(request) {
        if (!isCreationRequest(request)) return;
        count++;
        const result = readCreated(request, title).then(ad => ({ ad }), error => ({ error }));
        pending.push(result);
        firstCreation.resolve(result);
      }
      listeners.push(onRequest);
      authedPage.on('request', onRequest);
      return {
        count: () => count,
        async created() {
          const result = await firstCreation.promise;
          if (result.error) throw result.error;
          return result.ad;
        },
      };
    }

    try {
      await use(watch);
    } finally {
      for (const listener of listeners) authedPage.off('request', listener);
      const failures = (await Promise.all(pending)).filter(result => result.error);
      if (failures.length) {
        const errors = failures.map(result => result.error);
        throw new AggregateError(errors, errors.map(e => e.message).join('\n'));
      }
    }
  },
});

export { expect };
