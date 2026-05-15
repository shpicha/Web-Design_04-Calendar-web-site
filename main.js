// 1. КОНФИГУРАЦИЯ И ДАННЫЕ

// Ключ для сохранения бронирований в LocalStorage
const STORAGE_KEY = 'terra-forma-booking-state-v1';

// Пути к изображениям 
const studioImages = {
  hero: 'assets/hero-ceramics.png',
  wheel: 'assets/wheel-hands.png',
  shelves: 'assets/studio-shelves.png',
  gallery1: 'assets/gallery-ceramic-cups.png',
  gallery2: 'assets/gallery-pottery-wheel.png',
  gallery3: 'assets/gallery-plates.png',
  gallery4: 'assets/gallery-vases.png',
  gallery5: 'assets/gallery-bowls.png',
};

// Начальное состояние формы контактов
const contactInitial = {
  name: '',
  phone: '',
  email: '',
};

// Встроенные данные расписания
const SCHEDULE_DATA = {
  services: [
    { id: 'wheel-intro', name: 'Гончарный круг: вводное занятие', duration: '2 часа', price: 3200, description: 'Работа за кругом, базовая центровка глины и первая пиала с поддержкой мастера.' },
    { id: 'hand-building', name: 'Лепка вручную: фактурная чашка', duration: '2,5 часа', price: 3600, description: 'Формирование чашки без круга, фактуры, оттиски растений и мягкая органичная форма.' },
    { id: 'glazing-evening', name: 'Вечер глазурей', duration: '1,5 часа', price: 2400, description: 'Цветовые пробы, матовые и глянцевые покрытия, роспись готовой керамики.' },
    { id: 'family-clay', name: 'Семейный мастер-класс', duration: '2 часа', price: 2800, description: 'Спокойное занятие для взрослых и детей от 7 лет: тарелки, подвесы и маленькие скульптуры.' }
  ],
  slots: [
    { id: 's1', date: '2026-05-16', time: '11:00', serviceId: 'wheel-intro', capacity: 6, booked: 2 },
    { id: 's2', date: '2026-05-16', time: '15:00', serviceId: 'hand-building', capacity: 8, booked: 8 },
    { id: 's3', date: '2026-05-17', time: '12:00', serviceId: 'family-clay', capacity: 10, booked: 4 },
    { id: 's4', date: '2026-05-18', time: '19:00', serviceId: 'glazing-evening', capacity: 7, booked: 1 },
    { id: 's5', date: '2026-05-20', time: '18:30', serviceId: 'wheel-intro', capacity: 6, booked: 5 },
    { id: 's6', date: '2026-05-21', time: '19:00', serviceId: 'hand-building', capacity: 8, booked: 3 },
    { id: 's7', date: '2026-05-23', time: '11:00', serviceId: 'wheel-intro', capacity: 6, booked: 0 },
    { id: 's8', date: '2026-05-23', time: '16:00', serviceId: 'glazing-evening', capacity: 7, booked: 7 },
    { id: 's9', date: '2026-05-24', time: '12:00', serviceId: 'family-clay', capacity: 10, booked: 2 },
    { id: 's10', date: '2026-05-26', time: '19:00', serviceId: 'hand-building', capacity: 8, booked: 1 },
    { id: 's11', date: '2026-05-28', time: '18:30', serviceId: 'wheel-intro', capacity: 6, booked: 3 },
    { id: 's12', date: '2026-05-30', time: '13:00', serviceId: 'family-clay', capacity: 10, booked: 6 },
    { id: 's13', date: '2026-05-19', time: '12:00', serviceId: 'family-clay', capacity: 10, booked: 9 },
    { id: 's14', date: '2026-05-19', time: '18:00', serviceId: 'glazing-evening', capacity: 7, booked: 2 },
    { id: 's15', date: '2026-05-22', time: '17:30', serviceId: 'wheel-intro', capacity: 6, booked: 6 },
    { id: 's16', date: '2026-05-25', time: '11:30', serviceId: 'hand-building', capacity: 8, booked: 4 },
    { id: 's17', date: '2026-05-27', time: '19:30', serviceId: 'glazing-evening', capacity: 7, booked: 5 },
    { id: 's18', date: '2026-05-29', time: '18:00', serviceId: 'wheel-intro', capacity: 6, booked: 1 },
    { id: 's19', date: '2026-05-31', time: '12:00', serviceId: 'family-clay', capacity: 10, booked: 10 },
    { id: 's20', date: '2026-05-31', time: '16:00', serviceId: 'hand-building', capacity: 8, booked: 2 }
  ]
};

// 2. ГЛОБАЛЬНОЕ СОСТОЯНИЕ ПРИЛОЖЕНИЯ

const root = document.getElementById('root');

const state = {
  data: null,           // Данные услуг и слотов
  slots: [],            // Текущие слоты (с учетом бронирований из LS)
  selectedDate: '',     // Выбранная дата
  selectedService: 'all', // Выбранный фильтр услуги
  selectedSlotId: '',   // ID выбранного времени
  partySize: 1,         // Количество участников
  contact: { ...contactInitial }, // Данные пользователя
  status: { type: 'idle', message: '' }, // Статус сообщений (ошибка/успех)
  currentMonth: new Date().toISOString().slice(0, 7), // Текущий отображаемый месяц (YYYY-MM)
};

// 3. УТИЛИТЫ И ПОМОЩНИКИ

// Форматтеры дат
const DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });

// Экранирование HTML для защиты от XSS
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Форматирование цены
function formatPrice(value) {
  return `${value.toLocaleString('ru-RU')} ₽`;
}

// Преобразование даты в ключ YYYY-MM-DD
function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Получение названия месяца из строки YYYY-MM
function getMonthLabel(dateStr) {
  const [year, month] = dateStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(date);
}

// Получение названия дня недели
function getWeekdayLabel(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(date);
}

// Воспроизведение звука при клике
function playSparkleSound() {
  const audio = new Audio('sounds/sparkle.mp3');
  audio.volume = 0.4;
  audio.play().catch(() => {
    // Игнорируем ошибки автоплея или отсутствия файла
  });
}

// 4. ЛОГИКА РАБОТЫ С ДАННЫМИ (БРОНИРОВАНИЕ)

//Загрузка сохраненных бронирований из LocalStorage
function readSavedSlots(defaultSlots) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultSlots;
    
    const parsed = JSON.parse(saved);
    const savedById = new Map(parsed.map((slot) => [slot.id, slot]));
    // Объединяем дефолтные слоты с сохраненными изменениями booked
    return defaultSlots.map((slot) => savedById.get(slot.id) ?? slot);
  } catch {
    return defaultSlots;
  }
}

// Сохранение текущего состояния слотов в LocalStorage
function persistSlots() {
  if (state.slots.length > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.slots));
  }
}

// Расчет оставшихся мест в слоте
function getRemainingSeats(slot) {
  return Math.max(0, slot.capacity - slot.booked);
}

// Проверка доступности слота для указанного количества людей
function isSlotAvailable(slot, partySize = 1) {
  return getRemainingSeats(slot) >= partySize;
}

// Создание карты услуг для быстрого доступа по ID
function buildServiceMap(services) {
  return new Map(services.map((service) => [service.id, service]));
}

// Фильтрация слотов по дате и услуге
function getSlotsForDate(slots, date, serviceId = 'all') {
  return slots
    .filter((slot) => slot.date === date)
    .filter((slot) => serviceId === 'all' || slot.serviceId === serviceId)
    .toSorted((a, b) => a.time.localeCompare(b.time));
}

// Бронирование места (возвращает новый массив слотов)
function bookSlot(slots, slotId, partySize) {
  const seats = Number(partySize);
  if (!Number.isInteger(seats) || seats < 1) {
    throw new Error('Количество участников должно быть целым положительным числом.');
  }
  return slots.map((slot) => {
    if (slot.id !== slotId) return slot;
    if (!isSlotAvailable(slot, seats)) {
      throw new Error('На это время уже нет нужного количества мест.');
    }
    return { ...slot, booked: slot.booked + seats };
  });
}

// Получение уникальных дат из всех слотов
function getUniqueDates(slots) {
  return [...new Set(slots.map((slot) => slot.date))].toSorted();
}

// Форматирование метки даты для отображения
function getDateLabel(date) {
  const parsed = new Date(`${date}T00:00:00`);
  return {
    day: DATE_FORMATTER.format(parsed),
    weekday: WEEKDAY_FORMATTER.format(parsed).replace('.', ''),
  };
}

// Переключение месяцев в календаре
function navigateMonth(direction) {
  const [year, month] = state.currentMonth.split('-').map(Number);
  let newMonth = month + direction;
  let newYear = year;
  if (newMonth > 12) { newMonth = 1; newYear += 1; }
  else if (newMonth < 1) { newMonth = 12; newYear -= 1; }
  state.currentMonth = `${newYear}-${String(newMonth).padStart(2, '0')}`;
}

// Генерация сетки дней для календаря
function getCalendarDays(activeDate) {
  if (!activeDate) return [];
  const [year, month] = activeDate.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startOffset = (firstDay.getDay() + 6) % 7; // Пн=0, Вс=6
  
  const days = [];
  // Дни предыдущего месяца
  for (let index = startOffset - 1; index >= 0; index -= 1) {
    const previousDate = new Date(year, month - 1, -index);
    days.push({ date: toDateKey(previousDate), day: previousDate.getDate(), isCurrentMonth: false });
  }
  // Дни текущего месяца
  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    const currentDate = new Date(year, month - 1, day);
    days.push({ date: toDateKey(currentDate), day, isCurrentMonth: true });
  }
  // Дни следующего месяца для заполнения сетки
  let nextDay = 1;
  while (days.length % 7 !== 0) {
    const nextDate = new Date(year, month, nextDay);
    days.push({ date: toDateKey(nextDate), day: nextDate.getDate(), isCurrentMonth: false });
    nextDay += 1;
  }
  return days;
}

// Группировка слотов по датам для календаря
function getSlotsByDate(slots, selectedService) {
  return slots.reduce((dates, slot) => {
    if (selectedService !== 'all' && slot.serviceId !== selectedService) return dates;
    const daySlots = dates.get(slot.date) ?? [];
    daySlots.push(slot);
    dates.set(slot.date, daySlots);
    return dates;
  }, new Map());
}

// Сбор производных данных для рендера
function getDerivedState() {
  const services = state.data?.services ?? [];
  const serviceMap = buildServiceMap(services);
  const daySlots = getSlotsForDate(state.slots, state.selectedDate, state.selectedService);
  const selectedSlot = state.slots.find((slot) => slot.id === state.selectedSlotId);
  const selectedServiceDetails = selectedSlot ? serviceMap.get(selectedSlot.serviceId) : null;
  const availableSeats = selectedSlot ? getRemainingSeats(selectedSlot) : 0;
  
  return {
    availableSeats,
    daySlots,
    selectedServiceDetails,
    selectedSlot,
    serviceMap,
    services,
  };
}

// 5. РЕНДЕРИНГ КОМПОНЕНТОВ (HTML ШАБЛОНЫ)

function renderLoading() {
  root.innerHTML = `<div class="loading-screen"><div class="loading-screen__spinner"></div><p>Подготавливаем расписание студии...</p></div>`;
}

function renderStatus() {
  if (!state.status.message) return '';
  const className = state.status.type === 'success' ? 'status status--success' : 'status status--error';
  return `<p class="${className}">${escapeHtml(state.status.message)}</p>`;
}

function renderProgramCards(services) {
  return services.map((service) => `
    <article class="program-card" data-animate="fade-up">
      <span class="program-card__duration">${escapeHtml(service.duration)}</span>
      <h3>${escapeHtml(service.name)}</h3>
      <p>${escapeHtml(service.description)}</p>
      <div class="program-card__price">${formatPrice(service.price)}</div>
    </article>
  `).join('');
}

function renderCalendar(calendarDays, slotsByDate) {
  return calendarDays.map((day) => {
    const dateSlots = slotsByDate.get(day.date) ?? [];
    const totalRemaining = dateSlots.reduce((sum, slot) => sum + getRemainingSeats(slot), 0);
    const hasSlots = dateSlots.length > 0;
    const isSoldOut = hasSlots && totalRemaining === 0;
    const isAlmostFull = totalRemaining > 0 && totalRemaining <= 3;
    
    const className = [
      'calendar-day',
      !day.isCurrentMonth ? 'calendar-day--muted' : '',
      hasSlots && !isSoldOut ? 'calendar-day--has-slots' : '',
      isSoldOut ? 'calendar-day--sold-out' : '',
      isAlmostFull && !isSoldOut ? 'calendar-day--almost-full' : '',
      state.selectedDate === day.date ? 'calendar-day--active' : '',
    ].filter(Boolean).join(' ');

    return `
      <button class="${className}" type="button" data-action="date" data-date="${day.date}" ${hasSlots ? '' : 'disabled'}>
        <span>${day.day}</span>
        ${hasSlots ? `<small>${isSoldOut ? 'занято' : `${totalRemaining} мест`}</small>` : '<small></small>'}
      </button>
    `;
  }).join('');
}

function renderSlots(daySlots, serviceMap) {
  if (daySlots.length === 0) {
    return `<div class="empty-state"><span class="empty-state__icon">-</span><p>На выбранную дату нет занятий по этому направлению.</p><p>Выберите другой день в календаре или покажите все занятия.</p></div>`;
  }
  return daySlots.map((slot) => {
    const service = serviceMap.get(slot.serviceId);
    const remaining = getRemainingSeats(slot);
    const disabled = !isSlotAvailable(slot, state.partySize);
    const isLow = remaining > 0 && remaining <= 3;
    
    const className = [
      'slot-card',
      state.selectedSlotId === slot.id ? 'slot-card--active' : '',
      disabled ? 'slot-card--disabled' : '',
    ].filter(Boolean).join(' ');

    const seatsClass = remaining === 0 ? 'slot-card__seats--none' : isLow ? 'slot-card__seats--low' : '';

    return `
      <button class="${className}" ${disabled ? 'disabled' : ''} type="button" data-action="slot" data-slot-id="${slot.id}">
        <span class="slot-card__time"><span class="slot-card__time-icon">-</span>${slot.time}</span>
        <strong>${escapeHtml(service?.name ?? '')}</strong>
        <small>${escapeHtml(service?.description ?? '')}</small>
        <span class="slot-card__seats ${seatsClass}">
          ${remaining > 0 ? `${remaining} из ${slot.capacity}` : 'Мест нет'}
        </span>
      </button>
    `;
  }).join('');
}

function renderTestimonials() {
  const testimonials = [
    { text: 'Первый раз работала с глиной и боялась, что ничего не получится. Мастер Анна тактично помогала на каждом этапе.', name: 'Екатерина', role: 'Первое занятие' },
    { text: 'Пришли на семейный мастер-класс с детьми. Это было идеальное время вместе — никто не смотрел в телефон.', name: 'Михаил', role: 'Семейный мастер-класс' },
    { text: 'Хожу уже полгода раз в неделю. Медитативный процесс, отличная атмосфера и хорошие материалы.', name: 'Ольга', role: 'Постоянный посетитель' },
  ];
  return `<section class="testimonials-section" data-animate="fade-up">
    <div class="section-heading"><span class="eyebrow">Отзывы</span><h2>Что говорят о студии</h2></div>
    <div class="testimonials-grid">${testimonials.map((t) => `
      <article class="testimonial-card" data-animate="fade-up" data-animate-delay="100">
        <div class="testimonial-card__stars">★★★★★</div>
        <p class="testimonial-card__text">"${escapeHtml(t.text)}"</p>
        <div class="testimonial-card__author">
          <div class="testimonial-card__avatar">${t.name[0]}</div>
          <div><div class="testimonial-card__name">${escapeHtml(t.name)}</div><div class="testimonial-card__role">${escapeHtml(t.role)}</div></div>
        </div>
      </article>
    `).join('')}</div>
  </section>`;
}

// ОСНОВНАЯ ФУНКЦИЯ РЕНДЕРА ВСЕГО САЙТА
function render() {
  if (!state.data && state.status.type !== 'error') {
    renderLoading();
    return;
  }

  const { availableSeats, daySlots, selectedServiceDetails, selectedSlot, serviceMap, services } = getDerivedState();
  const slotsByDate = getSlotsByDate(state.slots, state.selectedService);
  const calendarDays = getCalendarDays(state.currentMonth);
  const selectedDateLabel = state.selectedDate ? getDateLabel(state.selectedDate) : null;
  const selectedWeekday = state.selectedDate ? getWeekdayLabel(state.selectedDate) : '';
  
  const formSubtitle = selectedSlot && selectedServiceDetails
    ? `${selectedServiceDetails.name}, ${selectedSlot.time}`
    : 'Выберите свободный слот';
    
  const totalPrice = selectedServiceDetails ? formatPrice(selectedServiceDetails.price * state.partySize) : '';
  const maxPartySize = selectedSlot ? Math.max(1, availableSeats) : 10;

  root.innerHTML = `
    <header class="site-header">
      <a href="#" class="site-header__logo"><img src="assets/logo.svg" alt="Terra Forma" class="logo-img" /></a>
      <nav class="site-header__nav">
        <a href="#about">О студии</a><a href="#programs">Направления</a><a href="#gallery">Галерея</a><a href="#booking">Расписание</a>
      </nav>
      <a href="#booking" class="site-header__cta">Записаться</a>
      <button class="mobile-menu-btn" aria-label="Меню">☰</button>
    </header>

    <main>
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero__bg"></div>
        <div class="hero__content">
          <div class="hero__badge"><span class="hero__badge-dot"></span>Набор на майские занятия открыт</div>
          <h1 id="hero-title">Terra Forma</h1>
          <p class="hero__description">Гончарная студия в тихом дворе Москвы. Камерные занятия по керамике для новичков и продолжающих.</p>
          <div class="hero__actions">
            <a class="hero__link" href="#booking">Выбрать мастер-класс →</a>
            <a class="hero__link hero__link--secondary" href="#about">Узнать о студии</a>
          </div>
        </div>
        <div class="hero__scroll"><span>Листайте вниз</span><span>↓</span></div>
      </section>

      <div class="stats-strip" aria-label="Статистика студии">
        <div class="stats-strip__item" data-animate="fade-up" data-animate-delay="0"><div class="stats-strip__number">8+</div><div class="stats-strip__label">лет работы</div></div>
        <div class="stats-strip__item" data-animate="fade-up" data-animate-delay="100"><div class="stats-strip__number">2500+</div><div class="stats-strip__label">учеников</div></div>
        <div class="stats-strip__item" data-animate="fade-up" data-animate-delay="200"><div class="stats-strip__number">4</div><div class="stats-strip__label">вида глины</div></div>
        <div class="stats-strip__item" data-animate="fade-up" data-animate-delay="300"><div class="stats-strip__number">18</div><div class="stats-strip__label">глазурей</div></div>
      </div>

      <section class="intro-strip" aria-label="Особенности студии">
        <article data-animate="fade-up" data-animate-delay="0"><span class="intro-strip__number">01</span><h2>Малые группы</h2><p>До 10 человек на занятии. Мастер успевает уделить внимание каждому.</p></article>
        <article data-animate="fade-up" data-animate-delay="100"><span class="intro-strip__number">02</span><h2>Материалы включены</h2><p>Глина, инструменты, первый обжиг и базовая глазурь уже входят в стоимость.</p></article>
        <article data-animate="fade-up" data-animate-delay="200"><span class="intro-strip__number">03</span><h2>Живое расписание</h2><p>После бронирования места сразу освобождаются.</p></article>
      </section>

      <section class="studio-story" id="about" aria-labelledby="story-title">
        <div class="studio-story__text">
          <span class="eyebrow">Процесс</span>
          <h2 id="story-title">Медленное ремесло без суеты</h2>
          <p>Мы строим занятия вокруг ощущения материала: влажность глины, след пальцев на поверхности, баланс формы на круге.</p>
          <p>Каждый ученик работает со своей глиной. По окончании занятия мастер подписывает работы и убирает на сушку.</p>
          <div class="studio-story__features">
            <span class="studio-story__feature"><span class="studio-story__feature-icon">+</span>Без опыта</span>
            <span class="studio-story__feature"><span class="studio-story__feature-icon">+</span>Всё включено</span>
            <span class="studio-story__feature"><span class="studio-story__feature-icon">+</span>Результат домой</span>
          </div>
        </div>
        <div class="story-grid" aria-hidden="true">
          <img src="${studioImages.wheel}" alt="Гончарный круг" />
          <img src="${studioImages.shelves}" alt="Керамика на полках" />
        </div>
      </section>

      <section class="program-section" id="programs" aria-labelledby="program-title">
        <div class="section-heading"><span class="eyebrow">Направления</span><h2 id="program-title">Что можно сделать в студии</h2><p>Занятия отличаются темпом, техникой и результатом.</p></div>
        <div class="program-grid">${renderProgramCards(services)}</div>
      </section>

      <section class="process-section" aria-labelledby="process-title">
        <div class="process-section__header"><span class="eyebrow">Как проходит занятие</span><h2 id="process-title">От мягкого комка глины до вещи, которую хочется забрать домой</h2></div>
        <ol class="process-list">
          <li data-animate="fade-up" data-animate-delay="0"><span class="process-list__number">01</span><h3>Знакомство с материалом</h3><p>Мастер показывает инструменты и объясняет свойства глины.</p></li>
          <li data-animate="fade-up" data-animate-delay="100"><span class="process-list__number">02</span><h3>Создание формы</h3><p>Вы работаете за гончарным кругом или вручную.</p></li>
          <li data-animate="fade-up" data-animate-delay="200"><span class="process-list__number">03</span><h3>Фактура и детали</h3><p>Добавляем ручки, бортики, оттиски растений.</p></li>
          <li data-animate="fade-up" data-animate-delay="300"><span class="process-list__number">04</span><h3>Обжиг и глазурь</h3><p>Студия сушит и обжигает работу. Готовность через 2-4 недели.</p></li>
        </ol>
      </section>

      <section class="gallery-section" id="gallery" aria-labelledby="gallery-title">
        <span class="eyebrow">Галерея</span><h2 id="gallery-title">Работы учеников студии</h2>
        <div class="gallery-grid">
          <div class="gallery-grid__item" data-animate="zoom-in" data-animate-delay="0"><img src="${studioImages.gallery1}" alt="Чашки" onerror="this.src='${studioImages.shelves}'" /><div class="gallery-grid__overlay"><span>Чашки и кружки</span></div></div>
          <div class="gallery-grid__item" data-animate="zoom-in" data-animate-delay="100"><img src="${studioImages.gallery2}" alt="Процесс" onerror="this.src='${studioImages.wheel}'" /><div class="gallery-grid__overlay"><span>Процесс</span></div></div>
          <div class="gallery-grid__item" data-animate="zoom-in" data-animate-delay="200"><img src="${studioImages.gallery3}" alt="Тарелки" onerror="this.src='${studioImages.shelves}'" /><div class="gallery-grid__overlay"><span>Тарелки</span></div></div>
          <div class="gallery-grid__item" data-animate="zoom-in" data-animate-delay="300"><img src="${studioImages.gallery4}" alt="Вазы" onerror="this.src='${studioImages.wheel}'" /><div class="gallery-grid__overlay"><span>Вазы</span></div></div>
          <div class="gallery-grid__item" data-animate="zoom-in" data-animate-delay="400"><img src="${studioImages.gallery5}" alt="Интерьер" onerror="this.src='${studioImages.shelves}'" /><div class="gallery-grid__overlay"><span>Интерьер</span></div></div>
        </div>
      </section>

      <section class="materials-section" aria-labelledby="materials-title">
        <div><span class="eyebrow">Включено</span><h2 id="materials-title">Все материалы уже ждут на рабочем столе</h2><p>Не нужно ничего покупать заранее. Мы готовим фартуки, глину, инструменты и глазури.</p></div>
        <div class="materials-list">
          <div class="materials-list__item" data-animate="fade-right" data-animate-delay="0"><div class="materials-list__icon">◇</div><div class="materials-list__content"><strong>4 вида глины</strong><span>белая, шамотная, красная и тёмная</span></div></div>
          <div class="materials-list__item" data-animate="fade-right" data-animate-delay="100"><div class="materials-list__icon">◈</div><div class="materials-list__content"><strong>18 глазурей</strong><span>матовые, молочные, розовые, зелёные</span></div></div>
          <div class="materials-list__item" data-animate="fade-right" data-animate-delay="200"><div class="materials-list__icon">◐</div><div class="materials-list__content"><strong>2 обжига</strong><span>утильный и политой для прочной вещи</span></div></div>
        </div>
      </section>

      ${renderTestimonials()}

      <section class="studio-info-section" aria-labelledby="studio-info-title">
        <div class="section-heading"><span class="eyebrow">После записи</span><h2 id="studio-info-title">Что нужно знать</h2><p>Основные условия, чтобы перед бронированием не оставалось вопросов.</p></div>
        <div class="info-grid">
          <article data-animate="fade-up" data-animate-delay="0"><div class="info-grid__icon">◎</div><span>Адрес</span><h3>Тихий двор рядом с метро</h3><p>Студия на первом этаже. Точный вход отправляем в письме.</p></article>
          <article data-animate="fade-up" data-animate-delay="100"><div class="info-grid__icon">↺</div><span>Перенос</span><h3>За 24 часа до занятия</h3><p>Если планы изменились, можно перенести бронь без потери оплаты.</p></article>
          <article data-animate="fade-up" data-animate-delay="200"><div class="info-grid__icon">◷</div><span>Готовность</span><h3>От 2 до 4 недель</h3><p>Изделие проходит сушку, два обжига и глазуровку.</p></article>
          <article data-animate="fade-up" data-animate-delay="300"><div class="info-grid__icon">⧉</div><span>Компания</span><h3>До 10 человек</h3><p>Для дней рождения можно забронировать несколько мест.</p></article>
        </div>
      </section>

      <section class="booking-shell" id="booking" aria-labelledby="booking-title">
        <div class="booking-heading">
          <div><span class="eyebrow">Календарь</span><h2 id="booking-title">Выберите мастер-класс</h2></div>
          <p>Календарь показывает дни с занятиями, свободные места и полностью занятые даты.</p>
        </div>
        <div class="booking-layout">
          <aside class="service-panel" aria-label="Фильтр занятий">
            <button class="${state.selectedService === 'all' ? 'service-card service-card--active' : 'service-card'}" type="button" data-action="service" data-service-id="all"><span>Все занятия</span><small>Полное расписание</small></button>
            ${services.map((service) => `
              <button class="${state.selectedService === service.id ? 'service-card service-card--active' : 'service-card'}" type="button" data-action="service" data-service-id="${service.id}">
                <span>${escapeHtml(service.name)}</span><small>${escapeHtml(service.duration)} · ${formatPrice(service.price)}</small>
              </button>
            `).join('')}
          </aside>
          <div class="calendar-panel">
            <div class="calendar-header">
              <div class="calendar-header__nav">
                <button class="calendar-header__nav-btn" type="button" data-action="prev-month" aria-label="Предыдущий месяц">←</button>
                <button class="calendar-header__nav-btn" type="button" data-action="next-month" aria-label="Следующий месяц">→</button>
              </div>
              <div class="calendar-header__title">
                <div class="calendar-header__month">${escapeHtml(getMonthLabel(state.currentMonth))}</div>
                <div class="calendar-header__year">${state.currentMonth.split('-')[0]}</div>
              </div>
              <div class="calendar-header__selected">
                ${state.selectedDate ? `<div class="calendar-header__selected-date">${escapeHtml(selectedDateLabel?.day ?? '')}</div><div class="calendar-header__selected-day">${escapeHtml(selectedWeekday)}</div>` : '<div class="calendar-header__selected-date">—</div><div class="calendar-header__selected-day">Выберите дату</div>'}
              </div>
            </div>
            <div class="month-calendar" aria-label="Календарь занятий">
              <div class="calendar-weekdays" aria-hidden="true"><span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span></div>
              <div class="calendar-grid">${renderCalendar(calendarDays, slotsByDate)}</div>
            </div>
            <div class="calendar-legend" aria-label="Обозначения календаря">
              <span class="calendar-legend__item"><span class="calendar-legend__dot calendar-legend__dot--free"></span> Есть места</span>
              <span class="calendar-legend__item"><span class="calendar-legend__dot calendar-legend__dot--few"></span> Осталось мало</span>
              <span class="calendar-legend__item"><span class="calendar-legend__dot calendar-legend__dot--full"></span> Занято</span>
            </div>
            ${state.selectedDate ? `
              <div class="selected-day-panel">
                <div class="selected-day-panel__date">${escapeHtml(selectedDateLabel?.day ?? '')} ${escapeHtml(selectedWeekday)}</div>
                <div class="selected-day-panel__info">${daySlots.length} занятий в расписании</div>
              </div>
            ` : ''}
            <div class="slot-grid" aria-live="polite">${renderSlots(daySlots, serviceMap)}</div>
          </div>
          <form class="booking-form" data-booking-form>
            <div class="form-title">
              <div class="form-title__icon">◌</div>
              <div><h3>Бронирование</h3><p>${escapeHtml(formSubtitle)}</p></div>
            </div>
            <label>Участников<input max="${maxPartySize}" min="1" name="partySize" type="number" value="${state.partySize}" data-party-size /></label>
            <label>Имя<input autocomplete="name" name="name" placeholder="Анна" type="text" value="${escapeHtml(state.contact.name)}" data-contact /></label>
            <label>Телефон<input autocomplete="tel" name="phone" placeholder="+7 900 000-00-00" type="tel" value="${escapeHtml(state.contact.phone)}" data-contact /></label>
            <label>Email<input autocomplete="email" name="email" placeholder="name@example.com" type="email" value="${escapeHtml(state.contact.email)}" data-contact /></label>
            ${selectedServiceDetails ? `<div class="summary-box"><span>К оплате в студии</span><strong>${totalPrice}</strong></div>` : ''}
            <button class="submit-button" type="submit">Забронировать</button>
            ${renderStatus()}
          </form>
        </div>
      </section>

      <footer class="site-footer">
        <div class="site-footer__top">
          <div class="site-footer__brand"><img src="assets/logo.svg" alt="Terra Forma" class="footer-logo" /><p>Керамика, мастер-классы и тихие вечера у гончарного круга. Москва.</p></div>
          <div class="site-footer__col"><h4>Навигация</h4><ul><li><a href="#about">О студии</a></li><li><a href="#programs">Направления</a></li><li><a href="#gallery">Галерея</a></li><li><a href="#booking">Расписание</a></li></ul></div>
          <div class="site-footer__col"><h4>Контакты</h4><ul><li><a href="tel:+79001234567">+7 900 123-45-67</a></li><li><a href="mailto:hello@terraforma.studio">hello@terraforma.studio</a></li></ul></div>
        </div>
        <div class="site-footer__bottom"><p class="site-footer__copyright">© 2024 Terra Forma. Все права защищены.</p><div class="site-footer__social"><a href="#" aria-label="Instagram">◈</a><a href="#" aria-label="Telegram">✇</a></div></div>
      </footer>
    </main>
  `;
  initAnimations();
}

// 6. АНИМАЦИИ И ОБРАБОТЧИКИ СОБЫТИЙ

function initAnimations() {
  const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.animateDelay || 0;
        setTimeout(() => entry.target.classList.add('animate-visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
}

function updateContactFromForm() {
  root.querySelectorAll('[data-contact]').forEach((input) => {
    state.contact[input.name] = input.value;
  });
}

// Глобальный слушатель кликов для звука и навигации
document.addEventListener('click', (event) => {
  // Воспроизводим звук при любом клике на кнопку или ссылку
  const target = event.target.closest('button, a[href^="#"], .hero__link, .site-header__cta');
  if (target) playSparkleSound();

  // Логика внутренних кнопок приложения
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const action = button.dataset.action;
  if (action === 'service') {
    state.selectedService = button.dataset.serviceId;
    state.selectedSlotId = '';
    state.status = { type: 'idle', message: '' };
  }
  if (action === 'prev-month') navigateMonth(-1);
  if (action === 'next-month') navigateMonth(1);
  if (action === 'date') {
    state.selectedDate = button.dataset.date;
    state.selectedSlotId = '';
    state.status = { type: 'idle', message: '' };
  }
  if (action === 'slot') {
    const slot = state.slots.find((item) => item.id === button.dataset.slotId);
    if (slot && isSlotAvailable(slot, state.partySize)) {
      state.selectedSlotId = slot.id;
      state.status = { type: 'idle', message: '' };
    }
  }
  render();
});

// Слушатель ввода в поля формы
root.addEventListener('input', (event) => {
  if (event.target.matches('[data-party-size]')) {
    const parsed = Number(event.target.value);
    state.partySize = Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
    state.selectedSlotId = '';
    state.status = { type: 'idle', message: '' };
    render();
  }
  if (event.target.matches('[data-contact]')) {
    state.contact[event.target.name] = event.target.value;
  }
});

// Обработка отправки формы бронирования
root.addEventListener('submit', (event) => {
  if (!event.target.matches('[data-booking-form]')) return;
  event.preventDefault();
  updateContactFromForm();

  const selectedSlot = state.slots.find((slot) => slot.id === state.selectedSlotId);
  if (!selectedSlot) {
    state.status = { type: 'error', message: 'Выберите доступное время в календаре.' };
    render();
    return;
  }
  if (!state.contact.name.trim() || !state.contact.phone.trim() || !state.contact.email.trim()) {
    state.status = { type: 'error', message: 'Заполните имя, телефон и email для подтверждения.' };
    render();
    return;
  }

  try {
    const bookedSeats = state.partySize;
    const bookedEmail = state.contact.email;
    const seatsLabel = bookedSeats === 1 ? 'место забронировано' : 'места забронированы';
    
    state.slots = bookSlot(state.slots, selectedSlot.id, bookedSeats);
    state.selectedSlotId = '';
    state.contact = { ...contactInitial };
    state.partySize = 1;
    state.status = {
      type: 'success',
      message: `Готово: ${bookedSeats} ${seatsLabel}. Мы отправим подтверждение на ${bookedEmail}.`,
    };
    persistSlots();
  } catch (error) {
    state.status = { type: 'error', message: error.message };
  }
  render();
});

// 7. ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ

function initApp() {
  renderLoading();
  
  // Инициализация данных
  const savedSlots = readSavedSlots(SCHEDULE_DATA.slots);
  state.data = SCHEDULE_DATA;
  state.slots = savedSlots;
  
  // Установка начальной даты
  const uniqueDates = getUniqueDates(savedSlots);
  state.selectedDate = uniqueDates[0] ?? '';
  if (uniqueDates[0]) {
    state.currentMonth = uniqueDates[0].slice(0, 7);
  }
  
  render();
  
  // Прокрутка к якорю при загрузке
  requestAnimationFrame(() => {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) target.scrollIntoView({ block: 'start' });
    }
  });
}

// Запуск приложения
initApp();