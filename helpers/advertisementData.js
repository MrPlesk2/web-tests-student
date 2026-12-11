import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  const title = `UI Lab ${randomUUID()}`;
  return {
    title,
    description: `Проверка публикации объявления ${title}`,
    price: 1234,
    quantity: 2,
    ...overrides,
  };
}
