// Общая страница использует page только текущего теста.
export class BasePage {
  constructor(page) {
    this.page = page;
  }

  // Открывает путь относительно use.baseURL.
  async open(path = '/') {
    await this.page.goto(path);
  }
}
