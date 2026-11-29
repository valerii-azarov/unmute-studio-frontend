const ui = {
  instagram: '@unmute.ua',
  filePrefix: 'unmute',
  topbar: {
    brand: 'UNMUTE',
    badge: 'Studio',
  },
  previewLabel: 'Попередній перегляд',
  editor: {
    template: 'Шаблон',
    format: 'Формат',
    theme: 'Тема',
    texts: 'Тексти',
    reset: 'Повернути приклад',
  },
  themes: {
    dark: 'Темна',
    light: 'Світла',
  },
  photo: {
    label: 'Фото',
    add: 'Додати фото',
    addHint: 'JPG або PNG, залишається на вашому пристрої',
    framing: 'Кадр по вертикалі',
    replace: 'Замінити',
    remove: 'Прибрати',
  },
  download: {
    idle: 'Завантажити PNG',
    busy: 'Готуємо картинку…',
    error: 'Не вдалося зберегти картинку. Спробуйте ще раз.',
    overflow: 'Текст не вміщується в макет — скоротіть його або приберіть зайві рядки.',
  },
  markupHint: '*слово* — лаймова плашка, ~слово~ — перекреслити лаймовою лінією, Enter — новий рядок.',
  event: {
    date: 'Дата',
    time: 'Час',
    place: 'Місце',
  },
  auth: {
    loading: 'Перевіряємо вхід…',
    eyebrow: 'Конструктор постів',
    lead: 'Шаблони UNMUTE для постів і сторіс: впиши текст, додай фото — і готова картинка для Instagram.',
    signIn: 'Увійти через Google',
    signingIn: 'Входимо…',
    note: 'Фото й тексти залишаються на вашому пристрої.',
    signOut: 'Вийти',
    errors: {
      generic: 'Не вдалося увійти. Спробуйте ще раз.',
      network: 'Немає зʼєднання з інтернетом. Перевірте мережу й спробуйте ще раз.',
      domain: 'Цей сайт не додано до дозволених доменів у Firebase.',
      notConfigured: 'Firebase не налаштовано: немає змінних VITE_FIREBASE_*.',
    },
  },
};

export { ui };
