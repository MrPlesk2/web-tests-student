# UI-тесты TestBoard: практика по архитектуре

Реализованы два обязательных сценария из PDF «13. Архитектура UI-тестов. Практика»:

1. Гость отправляет пустую форму входа и видит «Email обязателен» и
   «Пароль обязателен».
2. Пользователь входит через API, через меню открывает профиль и видит email
   своего учебного аккаунта из `.env`.

В обоих тестах явно выделены **Arrange → Act → Assert**. Page Object содержит
локаторы и действия; проверки результата находятся в тестах.

## Подготовка

Нужны Node.js 22.15 или новее, Git и учебный аккаунт
[TestBoard](https://testboard.avito.com/).

```bash
npm ci
npx playwright install chromium
```

Скопируйте `.env.example` в `.env` в корне проекта и заполните
`E2E_USER_EMAIL` и `E2E_USER_PASSWORD`. Значения также можно передать через
окружение; они имеют приоритет над файлом. `BASE_URL` по умолчанию —
`https://testboard.avito.com`. Секреты и сессии не коммитятся.

Гостевой тест не требует аккаунта. Для теста профиля нужен доступ к
`POST /api/v1/auth/login`; пользователь не создаётся заново и его данные
не изменяются.

## Структура

```text
pages/
  basePage.js         — page текущего теста и open(path)
  mainPage.js         — форма входа и переход в профиль через меню
  loginPopupPage.js   — локаторы попапа, submit(), openRegistration()
  profilePage.js      — заголовок и email профиля
helpers/auth.js       — API-вход и запись сессии в localStorage
fixtures/auth.fixture.js — изолированная фикстура authedPage
configs/environment.js  — baseURL, чтение .env и loadCredentials()
tests/practice/login.spec.js — сценарии и проверки по AAA
```

Старый `tests/empty-login.spec.js` перенесён в `tests/practice/login.spec.js`;
дублирующего сценария нет. Общей static page, общего storageState и зависимости
между тестами нет. Фикстура authedPage запускается только для теста профиля;
обычный page остаётся гостевым.

Хранилище сессии соответствует приложению: `auth_token`, `auth_user` и
Zustand `auth-storage`. Данные устанавливаются до загрузки приложения
и только на origin настроенного сайта.

## Запуск и проверка независимости

Каждый тест отдельно:

```bash
npm test -- tests/practice -g "пустая форма"
npm test -- tests/practice -g "вход через API"
```

Весь набор и три повторения каждого теста:

```bash
npm test -- tests/practice
npm test -- tests/practice --repeat-each=3
```

Видимый браузер, отладчик и HTML-отчёт:

```bash
npm test -- tests/practice --headed
npm test -- tests/practice --debug
npm run report
```

Отчёт находится в `playwright-report/index.html`. При падении сохраняются
скриншот и trace в `test-results`. Эти файлы могут содержать данные аккаунта
и исключены из Git.

## Объём задания

Условия PDF имеют приоритет над отличающимся старым описанием
`docs/02-architecture.md`. Выполнены оба обязательных сценария;
полная UI-регистрация отмечена в PDF как дополнительная и в набор не включена.
Переход к регистрации предусмотрен методом `LoginPopupPage.openRegistration()`.

Исходные материалы курса: [первая практика](docs/01-first-test.md),
[архитектура](docs/02-architecture.md), [будущая лабораторная](docs/03-laboratory.md).
Fork: [MrPlesk2/web-tests-student](https://github.com/MrPlesk2/web-tests-student).
