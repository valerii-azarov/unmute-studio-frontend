# unmute-studio-frontend

UNMUTE Studio — конструктор постів для Instagram у стилі UNMUTE: обираєш шаблон, вписуєш текст, додаєш фото й завантажуєш готове зображення.

## Стек

- Vite + React + TypeScript
- SCSS (CSS-модулі: `*.module.scss`)

## Запуск

```bash
npm install
npm run dev      # локально: http://localhost:5173
npm run build    # збірка в dist/
npm run preview  # перегляд збірки
```

## Деплой

Cloudflare Worker, підключений до GitHub:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
