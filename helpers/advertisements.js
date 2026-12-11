import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { baseURL } from '../configs/environment.js';
import { photoPath } from './advertisementData.js';

const endpoint = '/api/v1/advertisement';
const creationURL = new URL(endpoint, baseURL);

export function isCreationRequest(request) {
  const url = new URL(request.url());
  return request.method() === 'POST' && url.origin === creationURL.origin && url.pathname === endpoint;
}

export class AdvertisementApi {
  constructor(request, session) {
    this.request = request;
    this.headers = { Authorization: `Bearer ${session.token}` };
    this.ownerId = session.user.id;
  }

  async create({ title, description, price, quantity }) {
    const response = await this.request.post(endpoint, {
      headers: this.headers,
      multipart: {
        title, description, price: String(price), quantity: String(quantity),
        photos: { name: basename(photoPath), mimeType: 'image/png', buffer: await readFile(photoPath) },
      },
    });
    if (!response.ok()) throw new Error(`Создание объявления: HTTP ${response.status()}`);
    return response.json();
  }

  async removeCreated({ id, title }) {
    const params = { id };
    const response = await this.request.get(endpoint, { params });
    if (!response.ok()) throw new Error(`Проверка объявления ${id}: HTTP ${response.status()}`);
    const ad = await response.json();
    if (!this.ownerId || ad.user_id !== this.ownerId || ad.id !== id || ad.title !== title) {
      throw new Error(`Удаление отменено: для ${id} не подтверждены ID, владелец или название.`);
    }
    const removed = await this.request.delete(endpoint, { headers: this.headers, params });
    if (!removed.ok()) throw new Error(`Удаление ${id}: HTTP ${removed.status()}`);
    const after = await this.request.get(endpoint, { params });
    if (after.status() !== 404) throw new Error(`После удаления ${id} ожидался HTTP 404, получен ${after.status()}`);
  }
}
