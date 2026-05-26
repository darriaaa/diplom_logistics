## Швидкий запуск через Docker

```bash
docker compose up --build
```

Після старту відкрити:

```text
http://localhost:3000
```

Контрольний користувач після seed:

```text
Email: client@nexroute.ua
Password: nexroute2026
```

## Локальний запуск без Docker

1. Створити `.env` на основі `.env.example`.
2. Запустити PostgreSQL або використати `docker compose up db -d`.
3. Виконати команди:

```bash
npm install
npx prisma generate
npm run db:push
npm run db:seed
npm run dev
```

## Перевірка

```bash
npm run type-check
npm run build
```
