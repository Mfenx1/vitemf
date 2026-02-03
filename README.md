# mf — Module Federation demo

Turborepo + Vite + React + TypeScript + Module Federation.

## Установка

```bash
npm install
```

При конфликтах peer-зависимостей:

```bash
npm install --legacy-peer-deps
```

## Разработка

```bash
npm run dev
```

Стартуют host (5173), chat (5001), news (5002), home (5003). Host: http://localhost:5173

Отдельные приложения:

```bash
npm run dev:host
npm run dev:chat
npm run dev:news
npm run dev:home
```

## Скрипты

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск host и remotes в dev |
| `npm run build` | Сборка всех приложений |
| `npm run serve` | build + preview всех приложений |
| `npm run typecheck` | Проверка типов |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint с автофиксом |
| `npm run format` | Prettier |
| `npm run format:check` | Проверка форматирования |
| `npm run test` | Тесты |
| `npm run ci` | build + typecheck + lint + test + format:check |
