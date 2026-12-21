'use strict';
const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const range = (n) => Array.from({ length: n }, (_, i) => i);
const pad = (n) => String(n).padStart(2, '0');
const iso = (date) => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
const today = () => iso(new Date());
const local = (d) => new Date(d + 'T12:00:00');
const add = (d, n) => {
  const a = local(d);
  a.setDate(a.getDate() + n);
  return iso(a);
};
const diff = (d, b) => Math.round((local(d) - local(b)) / 86400000);
const format = (d, opts = { day: 'numeric', month: 'long' }) => local(d).toLocaleDateString('ru-RU', opts);
const short = (d) => format(d, { day: '2-digit', month: '2-digit' });
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const weekday = (d) => (local(d).getDay() + 6) % 7;
const monday = (d) => add(d, -weekday(d));
const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const reasons = ['Болезнь', 'Учёба / работа', 'Боль в кисти', 'Недосып / усталость', 'Другое'];
const statuses = { done: 'Выполнено', adapt: 'Адаптировано', miss: 'Пропущено', move: 'Перенесено' };
const cables = ['1 трос 1:2', '2 троса 1:1', 'Свободный вес', 'Стол'];
const hands = { R: 'Правая', L: 'Левая' };
const drills = [
  'Мёртвый старт без падения',
  'Охота за высотой',
  'Стоп – Захват – Переход',
  'Задержка старта',
];
const themes = {
  'Metrolist Warm': '#f2c094',
  Изумруд: '#7bdfb0',
  Кобальт: '#95baff',
  Аметист: '#c6a4ff',
  Малина: '#ff91b5',
  Монохром: '#dadada',
};
const safeLeft = ['pronation', 'table', 'wrist', 'supination', 'start', 'combo', 'side'];
// Исходные данные программы. В журнале хранятся снимки дней и фаз.
const plan = {
  phases: [
    { from: 1, to: 2, name: 'Калибровка весов', rpe: '7', rir: '3' },
    { from: 3, to: 6, name: 'Сила и координация', rpe: '7.5–8.5', rir: '2–3' },
    { from: 7, to: 7, name: 'Разгрузка', rpe: '6–7', rir: '—' },
    { from: 8, to: 9, name: 'Взрывной старт · RFD', rpe: '8–8.5', rir: '—' },
    { from: 10, to: 10, name: 'Закрепление и оценка прогресса', rpe: '—', rir: '—' },
  ],
  days: [
    {
      name: 'Тяжёлый силовой',
      focus: 'База верха и спина',
      exercises: [
        [
          'riser',
          'Оттяжка с ремнём на костяшке',
          'Блок · 1 трос',
          0,
          4,
          6,
          8,
          150,
          '0.5–1.25',
          'Осторожно, без вращения',
          'Райзер + оттяжка. Держи высоту костяшки, пауза 1 с в конце движения.',
        ],
        [
          'pronation',
          'Пронация через большой палец',
          'Блок · 1 трос',
          0,
          4,
          8,
          10,
          120,
          '0.5–1.25',
          'Блокировка при защите',
          'Проведи ремень через большой палец. Выполняй движение плавно, без рывка.',
        ],
        [
          'hammer',
          'Частичные молотковые сгибания',
          'Гантель / 1 трос',
          2,
          3,
          8,
          10,
          120,
          '1–2',
          'Только нейтрально при 0 боли',
          'Рабочий угол 90–110°. Сохраняй нейтральный хват.',
        ],
        [
          'pull',
          'Подтягивания узким нейтральным хватом / тяга блока',
          'Турник / 2 троса',
          1,
          3,
          8,
          10,
          150,
          '2–2.5',
          'Если тянет — только правая',
          'Сохраняй нейтральный хват. Для собственного веса без отягощения укажи 0 кг.',
        ],
        [
          'external',
          'Суперсет · Внешняя ротация плеча + разгибания пальцев',
          '1 трос / резинка',
          0,
          3,
          15,
          20,
          75,
          '',
          'Без боли',
          'Удерживай локоть у корпуса. После ротации плавно разогни пальцы с резинкой.',
        ],
      ],
    },
    {
      name: 'Лёгкий технический',
      focus: 'Стол и щадящая кисть',
      exercises: [
        [
          'table',
          'Техническая борьба за столом',
          'Стол',
          3,
          1,
          25,
          30,
          90,
          '',
          'Блокировка при защите',
          'Интенсивность 60–70%, без заруб. Отметь выполненные дриллы и общее время.',
        ],
        [
          'wrist',
          'Сгибание кисти на толстой ручке / роллере',
          'Блок · 1 трос',
          0,
          3,
          10,
          12,
          90,
          '0.5–1',
          'Блокировка при защите',
          'Удерживай предплечье на опоре. Двигай кистью плавно.',
        ],
        [
          'fingers',
          'Сведение пальцев на эксцентрике / толстой ручке',
          'Блок · 1 трос',
          0,
          3,
          10,
          12,
          90,
          '0.5–1',
          'Мягко при 0 боли',
          'Удерживай ручку пальцами, контролируй раскрытие.',
        ],
        [
          'supination',
          'Контролируемая супинация на блоке',
          'Блок · 1 трос',
          0,
          3,
          10,
          12,
          90,
          '0.5–1',
          'Блокировка при защите',
          'Следи за положением локтя, избегай резкого разворота кисти.',
        ],
        [
          'face',
          'Суперсет · Лицевая тяга + лёгкие разгибания кисти',
          '1 трос / гантель',
          0,
          3,
          15,
          20,
          60,
          '',
          'Без боли',
          'Тяни к лицу, сводя лопатки. Затем выполни лёгкие разгибания кисти.',
        ],
      ],
    },
    {
      name: 'Взрывной старт',
      focus: 'Средний день · RFD и центр',
      exercises: [
        [
          'start',
          'Взрывная стартовая оттяжка по сигналу',
          'Блок · 1 трос',
          0,
          5,
          4,
          4,
          120,
          '0.5–1',
          'Блокировка при защите',
          'Преднатяг 20–30%. Максимальная скорость по сигналу, 65–70% рабочего веса.',
        ],
        [
          'combo',
          'Комбо «Райзер + Пронация + Оттяжка»',
          'Блок · 1 трос',
          0,
          4,
          6,
          8,
          120,
          '0.5–1.25',
          'Блокировка при защите',
          'Удерживай высоту. В динамике считай повторы, в статике — секунды.',
        ],
        [
          'side',
          'Контролируемое боковое давление',
          'Блок · 1 трос',
          0,
          3,
          8,
          10,
          120,
          '0.5–1',
          'Блокировка при защите',
          'Плечо строго за рукой. Остановись при дискомфорте.',
        ],
        [
          'row',
          'Тяга нижнего блока одной рукой',
          'Блок · 2 троса',
          1,
          3,
          8,
          10,
          120,
          '2–2.5',
          'Без боли',
          'Зафиксируй локоть под углом 90°, не раскрывай его при тяге.',
        ],
        [
          'rope',
          'Суперсет · Трицепс с канатом + лёгкие вращения молотком',
          '1 трос / гантель',
          0,
          3,
          15,
          15,
          75,
          '',
          'Без вращений молотком',
          'Выполни разгибания с канатом, затем лёгкие вращения правой рукой.',
        ],
      ],
    },
  ],
};
for (const day of plan.days)
  day.exercises = day.exercises.map(([id, name, gear, cable, sets, min, max, rest, step, left, tip]) => ({
    id,
    name,
    gear,
    cable,
    sets,
    min,
    max,
    rest,
    step,
    left,
    tip,
    lock: safeLeft.includes(id),
  }));

// Хранилище изолировано по пути приложения, в том числе для GitHub Pages.
const KEY = 'armtrack:' + new URL('.', location.href).pathname;
const version = 1;
const validDate = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && iso(local(d)) === d;
const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const number = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
const record = (o) => o && typeof o === 'object' && !Array.isArray(o);
const str = (s, max = 150, min = 1) => typeof s === 'string' && s.trim().length >= min && s.length <= max;
function check(test, message = 'Некорректная структура данных') {
  if (!test) throw new Error(message);
}
function requiresLock(x) {
  return safeLeft.includes(x.id) || /пронаци|супинаци|борьба за столом|боковое давление/i.test(x.name);
}
function validateDay(day, seen = new Set()) {
  check(
    record(day) &&
      str(day.name) &&
      str(day.focus) &&
      Array.isArray(day.exercises) &&
      integer(day.exercises.length, 1, 20),
    'Проверь название, цель и упражнения дня'
  );
  for (const x of day.exercises) {
    check(
      record(x) &&
        str(x.id, 32) &&
        /^[a-z][a-z0-9_-]*$/.test(x.id) &&
        !seen.has(x.id) &&
        !Object.hasOwn(Object.prototype, x.id),
      'Нужны уникальные id упражнений латиницей'
    );
    seen.add(x.id);
    check(
      str(x.name) &&
        str(x.gear) &&
        str(x.tip, 600) &&
        str(x.left, 250) &&
        str(x.step, 30, 0) &&
        typeof x.lock === 'boolean' &&
        (!requiresLock(x) || x.lock),
      'Проверь описание и поле lock для упражнения ' + x.id
    );
    check(
      integer(x.cable, 0, 3) &&
        integer(x.sets, 1, 20) &&
        integer(x.min, 1, 500) &&
        integer(x.max, x.min, 500) &&
        integer(x.rest, 1, 1800) &&
        (x.id === 'table' ? x.cable === 3 && x.sets === 1 : x.cable !== 3),
      'Проверь трос, подходы, диапазон и отдых для ' + x.id
    );
  }
}
function validatePlan(p) {
  check(JSON.stringify(p).length <= 120000, 'Слишком большой план');
  check(
    record(p) && Array.isArray(p.days) && p.days.length === 3 && Array.isArray(p.phases),
    'Нужны phases и три дня в days'
  );
  let next = 1;
  for (const f of p.phases) {
    check(
      record(f) &&
        f.from === next &&
        integer(f.to, next, 10) &&
        str(f.name) &&
        str(f.rpe, 24) &&
        str(f.rir, 24),
      'Проверь границы фаз, RPE и RIR'
    );
    next = f.to + 1;
  }
  check(next === 11, 'Фазы должны охватывать недели 1–10 без разрывов');
  const seen = new Set();
  for (const day of p.days) validateDay(day, seen);
  return p;
}
function schedule(start, days) {
  return range(30).map((i) => ({
    date: add(start, Math.floor(i / 3) * 7 + days[i % 3] - days[0]),
    w: 1 + Math.floor(i / 3),
    type: i % 3,
  }));
}
function fresh() {
  const start = add(today(), (7 - weekday(today())) % 7),
    days = [0, 2, 4];
  return {
    version,
    start,
    days,
    slots: schedule(start, days),
    logs: {},
    plan,
    accent: themes['Metrolist Warm'],
    black: false,
    list: false,
    protect: true,
    timer: null,
  };
}
function validateState(s) {
  check(record(s) && s.version === version, 'Версия данных не поддерживается');
  validatePlan(s.plan);
  check(s.age == null || integer(s.age, 1, 120), 'Некорректный возраст');
  check(s.category == null || number(s.category, 1, 500), 'Некорректная категория');
  check(
    validDate(s.start) &&
      Array.isArray(s.days) &&
      s.days.length === 3 &&
      s.days.every((d, i) => integer(d, 0, 6) && (!i || d > s.days[i - 1])) &&
      Array.isArray(s.slots) &&
      s.slots.length === 30 &&
      s.slots.every((v, i) => validDate(v.date) && v.w === 1 + Math.floor(i / 3) && v.type === i % 3) &&
      new Set(s.slots.map((v) => v.date)).size === 30 &&
      typeof s.accent === 'string' &&
      /^#[a-f\d]{6}$/i.test(s.accent) &&
      ['black', 'list', 'protect'].every((k) => typeof s[k] === 'boolean') &&
      record(s.logs)
  );
  if (s.timer != null)
    check(record(s.timer) && number(s.timer.end, 0, 1e14) && number(s.timer.left, 0, 1e9));
  for (const [d, l] of Object.entries(s.logs)) {
    check(
      validDate(d) &&
        record(l) &&
        record(l.items) &&
        (l.status == null || (typeof l.status === 'string' && Object.hasOwn(statuses, l.status))) &&
        (l.status !== 'move' || validDate(l.target)) &&
        (l.status !== 'miss' || reasons.includes(l.reason)) &&
        (l.checked == null || typeof l.checked === 'boolean') &&
        (l.sleep == null || number(l.sleep, 0, 24)) &&
        (l.pain == null || integer(l.pain, 0, 10)) &&
        (l.click == null || typeof l.click === 'boolean') &&
        (l.light == null || typeof l.light === 'boolean') &&
        (!l.reason || reasons.includes(l.reason)) &&
        (!l.target || validDate(l.target)) &&
        (!l.drills || (Array.isArray(l.drills) && l.drills.every((i) => integer(i, 0, 3))))
    );
    if (l.day) {
      validateDay(l.day);
      check(
        integer(l.w, 1, 10) &&
          integer(l.type, 0, 2) &&
          str(l.phase.name) &&
          str(l.phase.rpe) &&
          str(l.phase.rir)
      );
    }
    for (const [id, item] of Object.entries(l.items)) {
      check(l.day?.exercises.some((x) => x.id === id) && record(item));
      for (const [arm, a] of Object.entries(item)) {
        check(
          ['R', 'L'].includes(arm) &&
            record(a) &&
            integer(a.cable, 0, 3) &&
            typeof a.static === 'boolean' &&
            Array.isArray(a.rows) &&
            a.rows.length <= 20
        );
        for (const row of a.rows)
          check(
            record(row) && number(row.kg, 0, 1500) && integer(row.rep, 1, 999) && number(row.rir, 0, 10)
          );
      }
    }
  }
  return s;
}
let blocked = false,
  storageWarning = '';
let editingCheckin = null;
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return validateState(JSON.parse(raw));
  } catch {
    blocked = true;
    storageWarning =
      'Хранилище недоступно или версия данных неизвестна. Запись отключена, исходные данные сохранены. Экспортируй копию в разделе ИИ.';
  }
  return fresh();
}
let db = read();
function save() {
  if (!blocked)
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      storageWarning = '';
      return true;
    } catch {
      storageWarning = 'Не удалось сохранить данные на устройстве. Экспортируй резервную копию.';
    }
  toast(storageWarning);
  return false;
}
const slot = (d) => db.slots.find((s) => s.date === d);
const log = (d) => db.logs[d] || { items: {} };
const edit = (d) => (db.logs[d] ??= { items: {} });
const historyDates = () => Object.keys(db.logs).sort().reverse();
const phase = (w) => db.plan.phases.find((f) => w >= f.from && w <= f.to);
function week(d) {
  if (slot(d)) return slot(d).w;
  if (d < db.start) return 0;
  if (d > add(db.slots[27].date, 6) && db.slots.every((s) => s.date < d)) return 11;
  return Math.max(1, ...db.slots.filter((s) => s.date <= d).map((s) => s.w));
}
function workout(d) {
  const l = log(d),
    s = slot(d);
  if (l.day) return l;
  if (s) return { ...l, ...s, phase: phase(s.w), day: db.plan.days[s.type] };
}
function snapshot(d) {
  const w = workout(d),
    l = edit(d);
  if (w && !l.day) Object.assign(l, { day: w.day, w: w.w, type: w.type, phase: w.phase });
  return l;
}
const isDone = (l) => ['done', 'adapt'].includes(l.status);
const stop = (l) => l.click || l.pain >= 3;
const completed = (w) =>
  db.slots.filter((s) => s.w === w).every((s) => s.date <= today() && isDone(log(s.date)));
const tabled = (l) => ['L', 'R'].some((h) => l.items.table?.[h]?.rows.length) || !!l.drills?.length;
const tableCount = (d = today()) =>
  historyDates().filter((k) => k <= d && diff(d, k) < 7 && tabled(log(k))).length;
const allExercises = () => db.plan.days.flatMap((d) => d.exercises);
const avgSleep = () => {
  const v = historyDates()
    .filter((d) => d <= today())
    .map((d) => log(d).sleep)
    .filter(Number.isFinite);
  return v.length ? (v.reduce((a, b) => a + b) / v.length).toFixed(1) + ' ч' : '—';
};
const sets = (x, w) => Math.max(1, x.sets - Number(w.w === 7) - Number(!!w.light));
const isLocked = (x, l, h) =>
  h === 'L' &&
  (stop(l) || (db.protect && x.lock) || (['hammer', 'fingers'].includes(x.id) && l.pain !== 0));
const ready = (x, l, rows) =>
  x.id !== 'table' &&
  !l.light &&
  l.w !== 7 &&
  l.pain != null &&
  !stop(l) &&
  rows.length >= sets(x, l) &&
  rows.every((r) => r.rep >= x.max && r.rir >= 2);
const maximum = (rows) => Math.max(...rows.map((r) => r.kg));
function series(id, h, until = today(), filter) {
  return historyDates()
    .filter((d) => d <= until)
    .flatMap((d) => {
      const a = log(d).items[id]?.[h];
      return a?.rows.length && (!filter || (a.cable === filter.cable && a.static === filter.static))
        ? [{ d, a, v: maximum(a.rows) }]
        : [];
    });
}
function signals() {
  const d = today(),
    w = week(d),
    list = [];
  const days = historyDates().filter((k) => k <= d),
    latest = days.find((k) => log(k).pain != null || log(k).click);
  if (latest && stop(log(latest)))
    list.push([
      'Сработал стоп-сигнал по кисти. Прекрати болезненную нагрузку и обсуди симптомы с врачом.',
      'wrist',
      'miss',
    ]);
  if (
    range(14).every((i) => {
      const l = log(add(d, -i));
      return l.pain === 0 && !l.click;
    })
  )
    list.push(['Левая стабильна 2 недели. Обсуди с врачом плавный возврат нагрузки.', 'wrist', 'done']);
  if (tableCount() > 1)
    list.push(['Стол чаще одного раза за 7 дней. Проверь расписание.', 'table', 'adapt']);
  if (completed(10) || w > 10)
    list.push(['Цикл завершён! Сформируй отчёт для ИИ и загрузи новый план.', 'ai']);
  if (w === 7) list.push(['Неделя разгрузки (Deload) · −1 подход, вес −15%.', 'today']);
  if ((w === 2 || w === 3) && completed(2))
    list.push(['Калибровка окончена — переходим в силовой блок (RPE ' + phase(3).rpe + ').', 'today']);
  const past = days.filter((k) => log(k).status && log(k).status !== 'move');
  if (past.length >= 2 && past.slice(0, 2).every((k) => log(k).status === 'miss'))
    list.push([
      'Серия пропусков. По плану снизь вес на 10% на возврате или сдвинь цикл.',
      'calendar',
      'adapt',
    ]);
  for (const x of allExercises())
    for (const h of ['R', 'L']) {
      if (x.id === 'table') continue;
      const entries = series(x.id, h),
        last = entries[0];
      if (!last || diff(d, last.d) > 13) continue;
      const values = [0, 1].map((i) =>
        entries
          .filter(
            (e) =>
              diff(monday(last.d), monday(e.d)) === 7 * i &&
              e.a.cable === last.a.cable &&
              e.a.static === last.a.static
          )
          .map((e) => e.v)
      );
      if (values[0].length && values[1].length && Math.max(...values[0]) === Math.max(...values[1]))
        list.push([
          `Вес стоит 2 недели · ${x.name} (${hands[h].toLowerCase()}). Проверь сон или обнови план через ИИ.`,
          'ai',
          'adapt',
        ]);
    }
  return list;
}

// Графика и общие элементы
const paths = {
  home: 'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',
  today: 'm6 3 4 4-3 3-4-4zM3 6 1.8 7.2M6 3l1-1m10 12 4 4-3 3-4-4zm1 7-1 1m4-4 1-1M8.5 8.5l7 7',
  calendar:
    'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM3 10h18M8 3v4m8-4v4M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.5h.1m3.9 0h.1',
  progress: 'm2 18 7-7 4 4 9-10m-7 0h7v7',
  wrist: 'M12 2q4 3 9 3 0 13-9 17Q3 18 3 5q5 0 9-3zm0 6v7m-3.5-3.5h7',
  table:
    'M2 17c0-4 1-9 4-13q1-2 3-1l3 2-2 3-2-1-1 6c3-2 6-1 7 0 3-5 8-3 8 2 0 4-4 6-9 6-4 0-8-1-11-4zm12-4 1 2',
  ai: 'M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9zm9-2v6m-3-3h6m-2 13v4m-2-2h4',
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  list: 'M4 6h.1M8 6h13M4 12h.1M8 12h13M4 18h.1M8 18h13',
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
  settings:
    'm4 8 2-4 4 1 2-3 3 3 4-1 2 4-2 4 2 4-2 4-4-1-3 3-2-3-4 1-2-4 2-4zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  timer: 'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM10 2h4m-2 0v3m6 3 2-2m-8 4v4l2 1',
  play: 'M7 4.5q0-1 1-.5l12 7.5q1 .5 0 1L8 20q-1 .5-1-.5z',
  pause: 'M8 5h2v14H8zm6 0h2v14h-2z',
  close: 'm6 6 12 12M6 18 18 6',
  back: 'M21 12H3m8-8-8 8 8 8',
  next: 'm9 6 6 6-6 6',
  prev: 'm15 6-6 6 6 6',
  check: 'm4 12 5 5L20 6',
  plus: 'M5 12h14M12 5v14',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1',
  moon: 'M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12z',
  copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  down: 'M4 17v4h16v-4M12 3v12m-5-5 5 5 5-5',
  up: 'M4 17v4h16v-4M12 15V3m-5 5 5-5 5 5',
  bars: 'M5 20V10m7 10V4m7 16v-7',
};
function icon(name, size = 23) {
  const solid = ['grid', 'play', 'pause'].includes(name);
  if (name === 'today')
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g transform="rotate(-45 12 12)"><rect x=".4" y="8" width="2.1" height="8" rx="1"/><rect x="3.3" y="5" width="3.5" height="14" rx="1.5"/><path d="M7.6 10.5h8.8v3H7.6z"/><rect x="17.2" y="5" width="3.5" height="14" rx="1.5"/><rect x="21.5" y="8" width="2.1" height="8" rx="1"/></g></svg>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${solid ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${size >= 40 ? 2.45 : 1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
const avatar = `<span class="avatar flower"><svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#efab6b" d="M0 0h64v64H0z"/><path fill="#4a2d23" d="M4 65q3-15 17-17l5-12-5-10L24 9l21 8 1 11 5 7-4 2-2 9-8 1 2 4q12 2 16 14Z"/><path fill="#ffca92" d="M31 21l12-1 1 9 5 5-4 1-2 9-8-1-6-8-2 2-3-8 6 1Z"/><path fill="#201616" d="m18 39 5-1-6-6-1-9-5 1 5-7-4-1 9-4-1-5 7 2 5-6 1 4 14-1-2 4 7 2-9 8-4-2-9 9-1 6-4-5-1 5 2 4zm18-12 8-2v3h-5l3 3h-3zm5 11 5-1-2 2zM8 64l5-11 13-6 12 10 1-7 10 4 8 10Z"/></svg></span>`;
$('#petals').setAttribute(
  'd',
  range(180)
    .map((i) => {
      const a = (i * Math.PI) / 90,
        r = 0.466 + 0.031 * Math.cos(10 * a);
      return (i ? 'L' : 'M') + (0.5 + r * Math.cos(a)) + ',' + (0.5 + r * Math.sin(a));
    })
    .join('') + 'Z'
);
const btn = (a, html, cls = '', attrs = '') =>
  `<button type="button" class="${cls}" data-act="${a}" ${attrs}>${html}</button>`;
const ib = (a, i, title, cls = '') =>
  btn(a, icon(i), 'round ' + cls, `aria-label="${title}" title="${title}"`);
const row = (a, i, t, sub = '') =>
  btn(
    a,
    icon(i) + `<span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>` + icon('next', 19),
    'row'
  );
const group = (html) => `<div class="group">${html}</div>`;
const panel = (html) => `<section class="panel">${html}</section>`;
const note = (s, c = '') => `<div class="notice ${c}">${esc(s)}</div>`;
const select = (id, opts, val) =>
  `<select id="${id}">${opts.map((t, i) => `<option value="${i}" ${val === i ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const toggle = (name, text, val) =>
  `<label class="switch">${text}<input type="checkbox" role="switch" data-toggle="${name}" ${val ? 'checked' : ''}></label>`;
const titleBar = (s, extra = '') => `<div class="spread"><h2>${esc(s)}</h2>${extra}</div>`;
const dateTitle = (d) => cap(format(d, { weekday: 'long', day: 'numeric', month: 'long' }));
const names = {
  home: 'Главная',
  today: 'Сегодня',
  calendar: 'Календарь',
  progress: 'Прогресс',
  wrist: 'Защита кисти',
  table: 'Стол и техника',
  ai: 'Отчёт для ИИ',
  settings: 'Настройки',
  history: 'История',
  exercise: 'Упражнение',
  day: 'Тренировка',
};
const nav = ['home', 'today', 'calendar', 'progress'];
let page = 'home',
  date = today(),
  month = date.slice(0, 7) + '-01',
  filter = 0,
  exerciseIndex = 0,
  hand = 'R',
  graphIndex = 0,
  graphCable = 0;
let stack = [],
  toastId,
  confirmAction,
  draft = '',
  draftTimer = 90;
const modal = $('#modal');
function toast(s) {
  if (modal.open) {
    let msg = $('#dialogMessage');
    if (!msg) {
      msg = document.createElement('div');
      msg.id = 'dialogMessage';
      msg.className = 'notice adapt';
      msg.setAttribute('role', 'alert');
      modal.append(msg);
    }
    msg.textContent = s;
    msg.scrollIntoView({ block: 'nearest' });
    return;
  }
  const el = $('#toast');
  el.textContent = s;
  el.classList.add('show');
  clearTimeout(toastId);
  toastId = setTimeout(() => el.classList.remove('show'), 3200);
}
function show(title, html) {
  modal.innerHTML =
    titleBar(title, ib('close', 'close', 'Закрыть')).replace('<h2>', '<h2 id="modalTitle">') + html;
  modal.showModal();
  modal.scrollTop = 0;
}
function confirmBox(title, body, action, label = 'Подтвердить') {
  confirmAction = action;
  show(title, body + btn('confirm', label, 'primary wide'));
}
function palette() {
  const root = document.documentElement;
  const rgb = db.accent
    .slice(1)
    .match(/../g)
    .map((h) => parseInt(h, 16));
  const mix = (v, k) => 'rgb(' + rgb.map((c) => Math.round(c * k + v * (1 - k))).join(',') + ')';
  const warm = db.accent === themes['Metrolist Warm'];
  const light = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114;
  const colors = {
    bg: db.black ? '#000000' : warm ? '#120E0B' : mix(5, 0.055),
    card: warm ? '#1E1813' : mix(18, 0.065),
    surface: warm ? '#2A211B' : mix(24, 0.095),
    chip: warm ? '#3F3126' : mix(30, 0.15),
    accent: db.accent,
    ink: light < 145 ? '#fff' : warm ? '#45260e' : '#171414',
    pale: light < 145 ? mix(255, 0.42) : db.accent,
    text: warm ? '#F5ECE4' : mix(247, 0.1),
    sub: warm ? '#B5A698' : mix(166, 0.15),
    bar: warm ? '#704927' : mix(39, 0.29),
  };
  for (const [k, v] of Object.entries(colors)) root.style.setProperty('--' + k, v);
  $('meta[name=theme-color]').content = colors.bg;
}
function athleteSummary() {
  const age = db.age ? ' · Возраст ' + db.age : '';
  const category = db.category ? ' · до ' + db.category + ' кг' : '';
  return age + category;
}
function profile() {
  show(
    'Профиль',
    group(
      `<div class="identity">${avatar}<div><h3>Высокий верх</h3><small>Posting Toproll${athleteSummary()}</small></div></div>`
    ) +
      group(row('history', 'history', 'История') + row('progress', 'bars', 'Статистика')) +
      group(row('ai', 'ai', 'ИИ-синхронизация') + row('settings', 'settings', 'Кастомизация и настройки')) +
      '<small class="center">ArmTrack · 1.0</small>'
  );
}
function go(next, d) {
  if (modal.open) modal.close();
  $('#toast').classList.remove('show');
  editingCheckin = null;
  if (nav.includes(next) && !d) stack = [];
  else stack.push({ page, date, exerciseIndex, hand, scroll: scrollY });
  if (d) date = d;
  else if (['today', 'wrist'].includes(next)) date = today();
  if (next === 'calendar') month = today().slice(0, 7) + '-01';
  page = next;
  render(true);
  window.scrollTo(0, 0);
}
function back() {
  const prev = stack.pop() || { page: 'home', date: today(), scroll: 0 };
  page = prev.page;
  date = prev.date;
  if (page === 'exercise') {
    exerciseIndex = prev.exerciseIndex;
    hand = prev.hand;
  }
  if (page === 'today' && date !== today()) page = 'day';
  render(true);
  window.scrollTo(0, prev.scroll);
}
function render(animate = false) {
  palette();
  const home = page === 'home',
    active = stack[0]?.page || page;
  $('#head').innerHTML =
    `<div class="brand">${home ? icon('today', 34) : stack.length ? ib('back', 'back', 'Назад') : ''}<h1>${home ? 'ArmTrack' : names[page]}</h1></div><div class="flex">${ib('history', 'history', 'История') + btn('profile', avatar, 'round', 'aria-label="Профиль"')}</div>`;
  $('#nav').innerHTML = nav
    .map((k) =>
      btn(
        k,
        `<span>${icon(k)}</span>${names[k]}`,
        k === active ? 'active' : '',
        k === active ? 'aria-current="page"' : ''
      )
    )
    .join('');
  const views = {
    home: homeView,
    today: dayView,
    day: dayView,
    calendar: calendarView,
    progress: progressView,
    exercise: exerciseView,
    settings: settingsView,
    ai: aiView,
    table: tableView,
    wrist: wristView,
    history: historyView,
  };
  $('#main').innerHTML = (storageWarning ? note(storageWarning, 'miss') : '') + views[page]();
  if (animate && matchMedia('(prefers-reduced-motion:no-preference)').matches)
    $('#main').animate(
      [
        { opacity: 0.55, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 170 }
    );
  mini();
}
const tiles = [
  [
    'today',
    '#ffbd5b',
    '#ff7544',
    '#ffe696',
    '#ea4c3f',
    '#552412',
    'M-10 4Q51 2 89 68T176 128H-10Z',
    'M160-10Q171 59 223 73T315 120V-10Z',
  ],
  [
    'calendar',
    '#a0e3ff',
    '#548cff',
    '#d8fcff',
    '#735bea',
    '#142d61',
    'M0-3Q106 4 94 49T22 132H0Z',
    'M300 10Q220 35 241 76T135 125H310Z',
  ],
  [
    'progress',
    '#c4f482',
    '#47ce92',
    '#f5ff9c',
    '#18a978',
    '#10452e',
    'M-5 120Q50 35 79 73T175 125H0Z',
    'M170-5Q206 5 236 51T310 75V-5Z',
  ],
  [
    'wrist',
    '#ff9eac',
    '#ed4f99',
    '#ffd5b5',
    '#d52275',
    '#631537',
    'M-5 18Q38 91 77 69T150 125H-5Z',
    'M238-5Q193 49 251 85T310 125V-5Z',
  ],
  [
    'table',
    '#d5aaff',
    '#9368ed',
    '#ffe0fb',
    '#6649db',
    '#3c1b65',
    'M-5-2Q99 28 79 76T126 122H-5Z',
    'M155 125Q221 86 209 44T295-4H306V122Z',
  ],
  [
    'ai',
    '#77ece0',
    '#33badb',
    '#c0ffd2',
    '#248cd7',
    '#0d404e',
    'M0 117Q92 81 49 39T161-3H0Z',
    'M214 126Q190 73 250 64T306-2V123Z',
  ],
];
function tile(t, sub) {
  const [id, a, b, c, e, fg, p, q] = t;
  return btn(
    id,
    `<span class="cover" style="--a:${a};--b:${b};color:${fg}"><svg class="shape" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}" opacity=".57" d="${p}"/><path fill="${e}" opacity=".5" d="${q}"/></svg>${icon(id, 52)}</span><span class="caption"><strong>${names[id]}</strong><small>${esc(sub)}</small></span>` +
      (db.list ? icon('next') : ''),
    'tile'
  );
}
function homeView() {
  const d = today(),
    w = week(d),
    n = Math.min(10, Math.max(1, w)),
    f = phase(n),
    session = workout(d);
  const sub = [
    statuses[log(d).status] || session?.day.name || 'Восстановление',
    db.days.map((i) => weekDays[i]).join(' · '),
    'Веса и сон',
    db.protect ? 'Защита включена' : 'Защита выключена',
    'Дриллы и практика',
    'План и данные',
  ];
  return (
    btn(
      'cycle',
      `<div class="heroCopy"><div class="week"><span class="flower">${n}</span>${w === 0 ? 'Старт ' + format(db.start) : w > 10 ? 'Цикл завершён' : `Неделя ${n} из 10`}${icon('next', 16)}</div><h2>${esc(f.name)}</h2><div class="metrics">RPE ${esc(f.rpe)} <b>·</b> RIR ${esc(f.rir)}</div><div class="track">${range(
        10
      )
        .map((i) => `<i class="${i < w ? 'lit' : ''}"></i>`)
        .join('')}</div></div><div class="art">${$('#art').innerHTML}</div>`,
      'hero'
    ) +
    signals()
      .map(([s, a, c]) => btn(a, esc(s) + icon('next', 18), 'notice ' + (c || '')))
      .join('') +
    `<div class="tools"><div class="filters">${['Все', 'Тренировки', 'Аналитика'].map((s, i) => btn('filter:' + i, s, i === filter ? 'selected' : '')).join('')}</div>
    <div class="modes">${ib('list', 'list', 'Список', db.list ? 'selected' : '') + ib('grid', 'grid', 'Плитки', !db.list ? 'selected' : '')}</div></div>
    <div class="tiles ${db.list ? 'asList' : ''}">${tiles.map((t, i) => (!filter || filter === ([2, 5].includes(i) ? 2 : 1) ? tile(t, sub[i]) : '')).join('')}</div>`
  );
}

// Чек-ин, журнал подходов и ограничения для левой руки
function checkin(d) {
  const l = log(d);
  if (l.checked && editingCheckin !== d && page !== 'wrist') {
    const info = [
      l.sleep == null ? '' : 'Сон ' + l.sleep + ' ч',
      'Кисть ' + l.pain + '/10',
      db.protect ? 'Защита вкл.' : 'Защита выкл.',
      l.light ? '−1 подход' : '',
    ]
      .filter(Boolean)
      .join(' · ');
    return (
      group(row('editCheck', 'check', 'Чек-ин сохранён', info)) +
      (stop(l) ? note('Стоп-сигнал по кисти. Не нагружай левую руку.', 'miss') : '')
    );
  }
  return panel(
    titleBar('Чек-ин', icon('moon')) +
      `<label class="spread">Сон, ч<input id="sleep" type="number" inputmode="decimal" min="0" max="24" step="0.1" value="${l.sleep ?? ''}" placeholder="—"></label>
    <div id="sleepNote">${sleepNote(d)}</div>${toggle('protect', 'Режим защиты левого запястья', db.protect)}
    <label class="spread" for="pain">Боль в левой кисти <strong id="painValue">${l.pain ?? '—'} / 10</strong></label>
    <input id="pain" type="range" min="0" max="10" value="${l.pain ?? 0}">
    <div class="spread">${btn('zero', 'Нет боли · 0', l.pain === 0 ? 'selected' : '')}<label class="check"><input id="click" type="checkbox" ${l.click ? 'checked' : ''}>Был щелчок / вылет</label></div>` +
      (stop(l)
        ? note(
            'Стоп-сигнал. Левую руку не нагружай. При щелчке во время травмы или сильной боли обратись за срочной медицинской помощью.',
            'miss'
          )
        : '') +
      btn('checkin', icon('check', 19) + 'Сохранить чек-ин', 'primary wide')
  );
}
function sleepNote(d) {
  const l = log(d);
  if (l.sleep == null || l.sleep >= 6) return '';
  return (
    note(
      'Сон меньше 6 часов. ' +
        (l.light
          ? 'Адаптация включена · −1 подход, RIR 3.'
          : 'По плану можно убрать один подход и оставить RIR 3.'),
      'adapt'
    ) +
    (workout(d) ? btn('light', l.light ? 'Отменить адаптацию' : 'Адаптировать под недосып', 'wide') : '')
  );
}
function wristView() {
  return (
    checkin(date) +
    panel(
      '<h2>Защита левой руки</h2><p>При защите заблокированы следующие упражнения.</p>' +
        allExercises()
          .filter((x) => x.lock)
          .map((x) => `<p class="flex">${icon('lock', 18)}${esc(x.name)}</p>`)
          .join('') +
        '<small>Сигналы трекера следуют твоему плану. Возврат к нагрузке согласуй с врачом и тренером.</small>'
    )
  );
}
function target(x, w, stat) {
  const rep = x.min + (x.max === x.min ? '' : '–' + x.max);
  return x.id === 'table' ? rep + ' мин' : sets(x, w) + ' × ' + rep + (stat ? ' с' : '');
}
function exerciseList(w) {
  return group(
    w.day.exercises
      .map((x, i) => {
        const a = w.items[x.id],
          count = (a?.R?.rows.length || 0) + (a?.L?.rows.length || 0);
        return btn(
          'ex:' + i,
          `<b class="index">${count ? icon('check', 18) : i + 1}</b><span>${esc(x.name)}<small>${target(x, w, a?.R?.static)} · ${x.rest} с отдыха${count ? ' · записано ' + count : ''}</small></span>${isLocked(x, w, 'L') ? '<span class="miss">' + icon('lock', 18) + '</span>' : ''}${icon('next', 18)}`,
          'row'
        );
      })
      .join('')
  );
}
function dayView() {
  const w = workout(date),
    l = log(date);
  const title = titleBar(dateTitle(date), ib('status:' + date, 'calendar', 'Отметить статус'));
  const detail = l.status
    ? note(
        statuses[l.status] +
          (l.reason ? ' · ' + l.reason : '') +
          (l.target ? ' → ' + format(l.target) : ''),
        l.status
      )
    : '';
  if (l.status === 'move')
    return (
      title +
      detail +
      btn('open:' + l.target, 'К новой дате · ' + format(l.target), 'primary wide') +
      checkin(date)
    );
  if (!w) {
    const next = db.slots.filter((s) => s.date > date).sort((a, b) => a.date.localeCompare(b.date))[0];
    return (
      title +
      detail +
      panel(
        `<h2 class="flex">${icon('moon')} День восстановления</h2><p>Цель плана по сну — 7,5+ ч. Для подростков ориентир — 8–10 ч. Лёгкая резинка только без боли.</p>` +
          (next
            ? row(
                'open:' + next.date,
                'today',
                db.plan.days[next.type].name,
                'Далее · ' + format(next.date)
              )
            : btn('cycle', 'Настроить цикл'))
      ) +
      checkin(date) +
      (l.drills?.length ? drillList(date) : '')
    );
  }
  return (
    title +
    detail +
    panel(
      `<small>Неделя ${w.w} · ${esc(w.phase.name)}</small><h2>${esc(w.day.name)}</h2><p ${w.light ? 'id="adapted"' : ''}>${esc(w.day.focus)} · RPE ${esc(w.phase.rpe)} · RIR ${w.light ? '3' : esc(w.phase.rir)}</p>` +
        (w.w === 7 ? note('Разгрузка · −1 подход и −15% рабочего веса') : '') +
        (tabled(l) && tableCount(date) > 1
          ? note('Больше одной тренировки за столом за 7 дней', 'adapt')
          : '')
    ) +
    checkin(date) +
    (l.drills?.length && !w.day.exercises.some((x) => x.id === 'table') ? drillList(date) : '') +
    titleBar('Упражнения') +
    exerciseList(w) +
    btn('finish', isDone(l) ? 'Изменить отметку' : 'Завершить тренировку', 'primary wide')
  );
}
function drillList(d) {
  return panel(
    titleBar('Дриллы', `<small>${log(d).drills?.length || 0} / 4</small>`) +
      drills
        .map(
          (t, i) =>
            `<label class="check"><input type="checkbox" data-drill="${i}" ${log(d).drills?.includes(i) ? 'checked' : ''}>${t}</label>`
        )
        .join('')
  );
}
function tableView() {
  const count = tableCount(),
    next = db.slots
      .filter((s) => s.date >= today() && workout(s.date)?.day.exercises.some((x) => x.id === 'table'))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
  return (
    panel(
      titleBar('За последние 7 дней', icon('table')) +
        `<h2>${count} за столом</h2><p>25–30 мин · 60–70%, без заруб. ${db.protect ? 'Левая рука заблокирована.' : ''}</p>` +
        (count > 1 ? note('Стол чаще 1 раза в неделю', 'adapt') : '') +
        (next ? row('open:' + next.date, 'calendar', 'По плану · ' + format(next.date)) : '')
    ) +
    titleBar('Сегодня, ' + format(today())) +
    drillList(today()) +
    tableHistory()
  );
}
function tableHistory() {
  return group(
    historyDates()
      .filter((d) => tabled(log(d)))
      .map((d) => row('open:' + d, 'table', format(d), `Дриллы · ${log(d).drills?.length || 0} из 4`))
      .join('')
  );
}
function current() {
  const w = workout(date),
    x = w.day.exercises[exerciseIndex],
    a = w.items[x.id]?.[hand] || { cable: x.cable, static: false, rows: [] };
  return { w, x, a };
}
function writeArm() {
  const { x, a } = current(),
    l = snapshot(date);
  (l.items[x.id] ??= {})[hand] = a;
  return a;
}
const rowText = (r, x, a) =>
  x.id === 'table' ? r.rep + ' мин' : `${r.kg} кг × ${r.rep}${a.static ? ' с' : ''} · RIR ${r.rir}`;
function exerciseView() {
  const { w, x, a } = current(),
    l = log(date),
    table = x.id === 'table';
  const prev = series(x.id, hand, add(date, -1), a)[0],
    last = a.rows.at(-1) || prev?.a.rows.at(-1);
  const kg = !a.rows.length && w.w === 7 && last ? +(last.kg * 0.85).toFixed(2) : last?.kg;
  const locked = isLocked(x, l, hand);
  const best =
    ready(x, w, a.rows) ||
    (!a.rows.length &&
      prev &&
      ready(
        log(prev.d).day.exercises.find((v) => v.id === x.id),
        log(prev.d),
        prev.a.rows
      ));
  const history = prev
    ? `<small>В прошлый раз · ${format(prev.d)}</small>${prev.a.rows.map((r) => `<div>${rowText(r, x, a)}</div>`).join('')}`
    : '<small>Для этой руки и режима ещё нет прошлых подходов.</small>';
  const entries = a.rows
    .map(
      (r, i) =>
        `<div class="spread"><span>${i + 1}. ${rowText(r, x, a)}</span>${ib('remove:' + i, 'close', 'Удалить подход')}</div>`
    )
    .join('');
  return (
    panel(
      `<small>${format(date)} · ${exerciseIndex + 1} из ${w.day.exercises.length}</small>` +
        titleBar(x.name, ib('tip', 'help', 'Техника')) +
        `<p>${esc(x.gear)} · ${target(x, w, a.static)} · отдых ${x.rest} с${x.step ? ' · шаг +' + esc(x.step) + ' кг' : ''}</p>
    <div class="split">${Object.entries(hands)
      .map(([k, t]) =>
        btn('hand:' + k, (isLocked(x, l, k) ? icon('lock', 18) : '') + t, hand === k ? 'selected' : '')
      )
      .join('')}</div>
    <small>Левая · ${esc(x.left)}</small>` +
        (locked
          ? note(
              stop(l)
                ? 'Стоп-сигнал по кисти'
                : db.protect && x.lock
                  ? 'Включена защита левого запястья'
                  : 'Нужна отметка 0 боли в чек-ине',
              'miss'
            ) + entries
          : (table ? '' : `<label>Снаряд${select('cable', cables.slice(0, 3), a.cable)}</label>`) +
            (x.id === 'combo' ? toggle('static', 'Статика, секунды', a.static) : '') +
            (best && !stop(l) && !w.light && w.w !== 7 ? note('Готов к прибавке', 'done') : '') +
            `<div class="previous">${history}</div>${entries}
      <form id="setForm">
      ${
        table
          ? ''
          : `<label>Вес, кг<input id="kg" type="number" min="0" max="1500" step="any" inputmode="decimal" value="${kg ?? ''}" placeholder="0" required></label>
      <div class="steps">${[-1.25, -0.5, 0.5, 1.25, 2.5].map((v) => btn('kg:' + v, (v > 0 ? '+' : '') + v)).join('')}</div>`
      }
      <div class="split"><label>${table ? 'Время, мин' : a.static ? 'Секунды' : 'Повторы'}<input id="rep" type="number" inputmode="numeric" min="1" max="999" required value="${last?.rep ?? x.min}"></label>
      ${table ? '' : `<label>RIR<input id="rir" type="number" inputmode="decimal" min="0" max="10" step=".5" required value="${w.light ? 3 : (last?.rir ?? (parseFloat(w.phase.rir) || ''))}"></label>`}</div>
      <button class="primary wide">${icon('check', 20)}${table ? 'Записать время' : `Записать подход · ${a.rows.length} / ${sets(x, w)}`}</button></form>
      ${btn('rest:' + x.rest, icon('timer', 19) + 'Отдых · ' + x.rest + ' с', 'wide')}`)
    ) +
    (table && !locked ? drillList(date) : '') +
    btn(
      exerciseIndex + 1 < w.day.exercises.length ? 'ex:' + (exerciseIndex + 1) : 'back',
      'Дальше ' + icon('next'),
      'wide'
    )
  );
}
$('#main').addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id !== 'setForm') return;
  const { w, x, a } = current();
  if (isLocked(x, w, hand)) return;
  if (a.rows.length >= 20) return toast('Максимум 20 записей');
  const r = {
    kg: Number($('#kg')?.value || 0),
    rep: Number($('#rep').value),
    rir: Number($('#rir')?.value || 0),
  };
  writeArm().rows.push(r);
  startTimer(x.rest);
  render();
  toast(
    x.id === 'table' && tableCount(date) > 1 ? 'Стол чаще раза за 7 дней' : 'Записано · ' + rowText(r, x, a)
  );
});

// Расписание меняется независимо от дат в журнале.
let selectedDate = today();
function calendarView() {
  const count = local(month);
  count.setMonth(count.getMonth() + 1, 0);
  const cells = range(count.getDate())
    .map((i) => {
      const d = add(month, i),
        l = log(d),
        s = slot(d);
      return btn(
        'status:' + d,
        `${i + 1}<i></i>`,
        `cell ${d === today() ? 'now' : ''} ${l.status || (s ? 'planned' : '')}`,
        `aria-label="${dateTitle(d)} ${statuses[l.status] || (s ? 'По плану' : 'Отдых')}"`
      );
    })
    .join('');
  return (
    `<div class="spread">${ib('month:-1', 'prev', 'Предыдущий месяц')}<h2>${cap(format(month, { month: 'long', year: 'numeric' }))}</h2>${ib('month:1', 'next', 'Следующий месяц')}</div>
    <div class="calendar">${weekDays.map((s) => `<small>${s}</small>`).join('')}${'<div></div>'.repeat(weekday(month))}${cells}</div>
    <div class="legend">${Object.entries({ planned: 'По плану', ...statuses })
      .map(([k, v]) => `<small class="${k}">● ${v}</small>`)
      .join('')}</div>
    <div class="split">${btn('cycle', 'Настроить цикл') + btn('shift', 'Сдвинуть цикл')}</div>` +
    titleBar('Расписание') +
    group(
      db.slots
        .filter((s) => s.date.startsWith(month.slice(0, 7)))
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((s) => {
          const w = workout(s.date);
          return row(
            'open:' + s.date,
            'today',
            short(s.date) + ' · ' + w.day.name,
            'Неделя ' + s.w + ' · ' + (statuses[w.status] || w.day.focus)
          );
        })
        .join('') || row('jump', 'calendar', 'К началу цикла', format(db.start))
    )
  );
}
function statusBox(d) {
  selectedDate = d;
  const w = workout(d),
    l = log(d);
  show(
    dateTitle(d),
    (w ? `<p>${esc(w.day.name)} · Неделя ${w.w}</p>` : '<p>День восстановления</p>') +
      (l.status
        ? note(
            statuses[l.status] +
              (l.reason ? ' · ' + l.reason : '') +
              (l.target ? ' → ' + format(l.target) : ''),
            l.status
          )
        : '') +
      btn('open:' + d, w ? 'Открыть тренировку' : 'Открыть чек-ин', 'primary wide') +
      (l.status === 'move'
        ? btn('open:' + l.target, 'К новой дате · ' + format(l.target), 'wide')
        : `<div class="statusGrid">${Object.entries(statuses)
            .map(([k, v]) => (k === 'move' && !slot(d) ? '' : btn('mark:' + k, v, k)))
            .join('')}</div>`) +
      (l.status ? btn('clear', l.status === 'move' ? 'Отменить перенос' : 'Снять отметку', 'wide') : '')
  );
}
function mark(status, reason, target) {
  const l = snapshot(selectedDate);
  l.status = status;
  delete l.reason;
  delete l.target;
  if (reason) l.reason = reason;
  if (target) l.target = target;
  changed(statuses[status]);
}
function changed(msg) {
  modal.close();
  save();
  render();
  if (msg) toast(msg);
}
function moveBox() {
  const d = selectedDate;
  if (Object.keys(log(d).items).length || isDone(log(d))) return toast('У тренировки уже есть записи');
  const next = range(42)
    .map((i) => add(d, i + 1))
    .find((k) => !slot(k) && !log(k).status && !log(k).day);
  show(
    'Перенести тренировку',
    (next ? btn('move:' + next, 'На ' + format(next), 'primary wide') : '') +
      `<label>Другая дата<input type="date" id="destination" value="${next || d}"></label>` +
      btn('move', 'Перенести', 'wide')
  );
}
function moveTo(to) {
  const from = selectedDate,
    s = slot(from);
  if (
    !s ||
    !validDate(to) ||
    to < '1900-01-01' ||
    to > '2200-12-31' ||
    slot(to) ||
    log(to).day ||
    log(to).status
  )
    return toast('Выбери свободный день');
  snapshot(from);
  s.date = to;
  mark('move', null, to);
}
function cycleBox() {
  show(
    'Цикл тренировок',
    `<label>Старт цикла<input type="date" id="start" min="1900-01-01" max="2200-12-31" value="${db.start}"></label>
    <p>Выбери три дня. Если старт не совпадает с первым днём в списке, цикл начнётся в ближайший такой день после старта.</p>
    <div class="dayPick">${weekDays.map((t, i) => btn('pick', t, db.days.includes(i) ? 'selected' : '', `data-index="${i}"`)).join('')}</div>` +
      db.plan.phases
        .map(
          (f) =>
            `<p>${f.from}${f.to === f.from ? '' : '–' + f.to} · ${esc(f.name)}<small>RPE ${esc(f.rpe)} · RIR ${esc(f.rir)}</small></p>`
        )
        .join('') +
      note('Новое расписание заменит переносы текущего цикла. Все записи останутся на исходных датах.') +
      btn('applyCycle', 'Сохранить расписание', 'primary wide')
  );
}
function applyCycle() {
  const days = Array.from(document.querySelectorAll('.dayPick .selected'), (el) => +el.dataset.index);
  let start = $('#start').value;
  if (!validDate(start) || !$('#start').checkValidity() || days.length !== 3)
    return toast('Укажи дату и три дня недели');
  start = add(start, (7 + days[0] - weekday(start)) % 7);
  const slots = schedule(start, days);
  if (slots.some((s) => log(s.date).status === 'move' || (log(s.date).day && log(s.date).type !== s.type)))
    return toast('Есть пересечение с историей. Выбери другую дату старта.');
  Object.assign(db, { start, days, slots });
  month = start.slice(0, 7) + '-01';
  changed('Расписание обновлено');
}
function shiftBox() {
  const pending = db.slots
    .filter((s) => !log(s.date).day && !log(s.date).status)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!pending.length) return toast('Все тренировки уже отмечены');
  show(
    'Сдвинуть цикл',
    `<p>Сдвинутся тренировки без записей, начиная с выбранной. Даты пропусков и подходов сохранятся.</p>
    <label>С какой тренировки<select id="shiftStart">${pending.map((s) => `<option value="${s.date}">${format(s.date)} · ${esc(db.plan.days[s.type].name)}</option>`).join('')}</select></label>
    <label>На сколько дней вперёд<input type="number" id="delay" min="1" max="365" value="7"></label>` +
      btn('applyShift', 'Сдвинуть цикл', 'primary wide')
  );
}
function shift() {
  const n = +$('#delay').value,
    from = $('#shiftStart').value;
  if (!integer(n, 1, 365)) return toast('Выбери от 1 до 365 дней');
  const slots = db.slots.map((s) =>
    s.date >= from && !log(s.date).day && !log(s.date).status ? { ...s, date: add(s.date, n) } : s
  );
  if (
    new Set(slots.map((s) => s.date)).size !== 30 ||
    slots.some((s, i) => s.date !== db.slots[i].date && (log(s.date).day || log(s.date).status))
  )
    return toast('Даты заняты. Попробуй другой сдвиг.');
  for (const l of Object.values(db.logs)) {
    if (l.status === 'move') {
      const i = db.slots.findIndex((s) => s.date === l.target && s.type === l.type && s.w === l.w);
      if (i >= 0) l.target = slots[i].date;
    }
  }
  if (db.start === db.slots[0].date && slots[0].date !== db.start) db.start = slots[0].date;
  db.slots = slots;
  month = add(from, n).slice(0, 7) + '-01';
  changed('Цикл сдвинут');
}
function historyView() {
  const days = historyDates();
  return days.length
    ? group(
        days
          .map((d) => {
            const l = log(d),
              title = l.day?.name || (tabled(l) ? 'Стол и техника' : 'Чек-ин');
            const info = [
              statuses[l.status],
              l.reason,
              l.target ? '→ ' + format(l.target) : '',
              l.sleep != null ? 'Сон ' + l.sleep + ' ч' : '',
              l.pain != null ? 'Боль ' + l.pain + '/10' : '',
              l.click ? 'Щелчок' : '',
            ]
              .filter(Boolean)
              .join(' · ');
            return row(
              'open:' + d,
              l.status === 'miss' ? 'close' : isDone(l) ? 'check' : 'history',
              short(d) + '.' + d.slice(0, 4) + ' · ' + title,
              info
            );
          })
          .join('')
      )
    : panel(
        '<h2>Записей пока нет</h2><p>Здесь появятся подходы, чек-ины и причины пропусков.</p>' +
          btn('today', 'Перейти к сегодняшнему дню', 'primary')
      );
}

// Графики, сводки и обмен данными
function chart(lines, unit) {
  const points = lines.flatMap((l) => l.points),
    dates = [...new Set(points.map((e) => e.d))].sort().slice(-30);
  if (!dates.length) return '<p class="empty">График появится после первой записи</p>';
  const vals = points.filter((p) => dates.includes(p.d)).map((e) => e.v);
  const max = Math.max(...vals, 1),
    min = Math.min(...vals);
  const low = Math.max(0, Math.floor(min - (max - min) * 0.2) - 1),
    high = Math.ceil(max + (max - min) * 0.2) + 1;
  const x = (d) =>
    dates.length === 1 ? 184 : 44 + (diff(d, dates[0]) / diff(dates.at(-1), dates[0])) * 280;
  const y = (v) => 120 - (100 * (v - low)) / (high - low);
  return `<svg class="chart" viewBox="0 0 360 152" role="img" aria-label="Динамика, ${unit}">
    ${[high, (high + low) / 2, low].map((v) => `<path stroke="currentColor" opacity=".17" d="M40 ${y(v)}h296"/><text x="34" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${lines
      .map((line) => {
        const visible = line.points.filter((p) => dates.includes(p.d));
        return visible.length
          ? `<polyline fill="none" stroke="${line.color}" stroke-width="2.6" stroke-linejoin="round" points="${visible.map((p) => x(p.d) + ',' + y(p.v)).join(' ')}"/>${visible.map((p) => `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="3.7" fill="${line.color}"><title>${short(p.d)} · ${p.v} ${unit}</title></circle>`).join('')}`
          : '';
      })
      .join('')}
    ${[...new Set([dates[0], dates.at(-1)])].map((d) => `<text y="143" x="${x(d)}" text-anchor="middle">${short(d)}</text>`).join('')}</svg>
    <div class="legend">${lines.map((l) => `<span style="color:${l.color}">● ${l.name} · ${l.points.length ? l.points[0].v + ' ' + unit : '—'}</span>`).join('')}</div>`;
}
const metrics = () =>
  ['done', 'adapt', 'miss', 'move'].map(
    (k) => historyDates().filter((d) => d <= today() && log(d).status === k).length
  );
function catalog() {
  const map = new Map();
  for (const x of [...allExercises(), ...historyDates().flatMap((d) => log(d).day?.exercises || [])])
    if (!map.has(x.id)) map.set(x.id, x);
  return [...map.values()];
}
let graphStatic = false;
function progressView() {
  const list = catalog().filter((x) => x.id !== 'table'),
    x = list[graphIndex] || list[0];
  const sleep = historyDates()
    .filter((d) => d <= today() && log(d).sleep != null)
    .map((d) => ({ d, v: log(d).sleep }));
  if (graphCable == null) graphCable = x.cable;
  const lines = Object.keys(hands).map((h) => ({
    name: hands[h],
    color: h === 'R' ? 'var(--pale)' : '#77d8cc',
    points: series(x.id, h, today(), { cable: graphCable, static: x.id === 'combo' && graphStatic }),
  }));
  const count = tableCount();
  return (
    `<div class="metricsGrid">${metrics()
      .map((n, i) =>
        panel(
          `<h2 class="${Object.keys(statuses)[i]}">${n}</h2><small>${Object.values(statuses)[i]}</small>`
        )
      )
      .join('')}</div>` +
    panel(
      '<h2>Рабочий вес, кг</h2><p>Максимум за тренировку · до 30 последних дат</p>' +
        select(
          'exerciseSelect',
          list.map((x) => x.name),
          graphIndex
        ) +
        select('graphCable', cables.slice(0, 3), graphCable) +
        (x.id === 'combo' ? toggle('graphStatic', 'Статика', graphStatic) : '') +
        chart(lines, 'кг')
    ) +
    panel(
      titleBar('Сон', `<small>В среднем · ${avgSleep()}</small>`) +
        chart([{ name: 'Последний сон', points: sleep, color: 'var(--pale)' }], 'ч')
    ) +
    (count > 1 ? note('Стол чаще 1 раза за 7 дней', 'adapt') : '') +
    group(row('table', 'table', 'Стол за 7 дней · ' + count) + row('history', 'history', 'Полная история'))
  );
}
function settingsView() {
  return (
    panel(
      titleBar('Профиль спортсмена') +
        `<p>Поля необязательны. Значения хранятся на устройстве и включаются в отчёт для ИИ и резервную копию.</p>
      <div class="split">
        <label>Возраст, лет<input id="age" type="number" min="1" max="120" inputmode="numeric" value="${db.age ?? ''}"></label>
        <label>Категория до, кг<input id="category" type="number" min="1" max="500" step="0.1" inputmode="decimal" value="${db.category ?? ''}"></label>
      </div>` +
        btn('saveAthlete', 'Сохранить профиль', 'wide primary')
    ) +
    panel(
      titleBar('Цветовая тема') +
        `<div class="themes">${Object.entries(themes)
          .map(([name, color]) =>
            btn(
              'color:' + color,
              `<i style="background:${color}">${db.accent === color ? icon('check', 19) : ''}</i>${name}`
            )
          )
          .join('')}</div>
    <label class="spread">Свой акцент<input type="color" id="customColor" value="${db.accent}"></label>` +
        toggle('black', 'Чистый чёрный AMOLED', db.black) +
        toggle('list', 'Список вместо плиток', db.list)
    ) +
    group(
      row(
        'cycle',
        'calendar',
        'Цикл и расписание',
        format(db.start) + ' · ' + db.days.map((d) => weekDays[d]).join(' / ')
      ) +
        row('wrist', 'wrist', 'Защита кисти') +
        row('ai', 'ai', 'План и резервные копии')
    ) +
    panel(
      '<h3>ArmTrack · 1.0</h3><p>Записи хранятся только в этом браузере. Перед очисткой данных сделай резервную копию.</p><small>Параметры взяты из твоего плана. Обсуждай его изменения с тренером. При боли обратись к врачу.</small>'
    )
  );
}
function report() {
  const dates = historyDates().filter((d) => d <= today()),
    w = week(today()),
    f = phase(Math.max(1, Math.min(w, 10)));
  const stats = metrics()
    .map((n, i) => Object.values(statuses)[i] + ' ' + n)
    .join(', ');
  const misses = dates.filter((d) => log(d).status === 'miss').map((d) => d + ' ' + log(d).reason);
  const alerts = signals().map((a) => a[0]);
  const symptoms = dates
    .filter((d) => stop(log(d)))
    .map((d) => d + ' ' + (log(d).pain ?? '—') + '/10' + (log(d).click ? ' щелчок' : ''));
  const details = catalog().flatMap((x) =>
    Object.keys(hands).flatMap((h) => {
      const v = series(x.id, h);
      return v.length
        ? [
            `${x.name} / ${hands[h]}: ` +
              v
                .slice(0, 10)
                .reverse()
                .map(
                  ({ d, a }) => `${d} ${cables[a.cable]} ${a.rows.map((r) => rowText(r, x, a)).join(', ')}`
                )
                .join(' → '),
          ]
        : [];
    })
  );
  return [
    'ArmTrack · ' + today() + athleteSummary() + ' · Высокий верх (Posting Toproll) с выходом в связки.',
    (w === 0 ? 'До старта' : w > 10 ? 'Цикл окончен' : 'Неделя ' + w + ' · ' + f.name) +
      ' · ' +
      db.days.map((i) => weekDays[i]).join('/') +
      ' · защита левой ' +
      (db.protect ? 'вкл' : 'выкл'),
    stats + '. Пропуски: ' + (misses.join(', ') || 'нет') + '. Средний сон: ' + avgSleep(),
    'Стол: ' + tableCount() + ' за 7 дней, ' + dates.filter((d) => tabled(log(d))).length + ' всего.',
    'Стоп-сигналы: ' +
      (symptoms.join(', ') || 'нет') +
      '. Текущие уведомления: ' +
      (alerts.join(' ') || 'нет'),
    'Последние 10 записей по упражнению и руке. Отсутствие записи не означает нулевую нагрузку.',
    ...details,
    'Предложи корректировку плана для обсуждения с тренером. Не снимай защиту и не давай медицинского допуска. Верни только JSON без Markdown строго по структуре ниже. Сохрани id и типы полей. phases покрывают недели 1–10 без пропусков. days — 3 дня по порядку, exercises — 1–20 упражнений в день. cable: 0 = 1:2, 1 = 1:1, 2 = свободный вес, 3 = стол. sets 1–20, min и max 1–500, rest 1–1800 с. У стола 1 подход в минутах. Для вращений и стола lock=true. Разгрузка на 7-й неделе автоматическая.',
    JSON.stringify(db.plan),
  ].join('\n');
}
function aiView() {
  return (
    panel(
      '<h2>Отчёт для ИИ</h2><p>В отчёт входят сон, состояние кисти и результаты. Проверь текст перед отправкой в чат.</p>' +
        btn('copy', icon('copy', 20) + 'Скопировать отчёт для ИИ', 'primary wide') +
        `<details><summary>Посмотреть отчёт</summary><textarea id="report" readonly>${esc(report())}</textarea></details>`
    ) +
    panel(
      '<h2>Загрузить план от ИИ</h2><p>Вставь JSON из ответа или измени текущий план.</p>' +
        `<textarea spellcheck="false" aria-label="План JSON" id="json" placeholder='{"phases": […], "days": […]}'>${esc(draft)}</textarea><div id="validation" role="alert"></div>` +
        btn('editPlan', 'Открыть текущий JSON', 'wide') +
        btn('preview', 'Проверить изменения', 'primary wide')
    ) +
    panel(
      '<h2>Резервная копия</h2><p>Полный JSON с историей, расписанием и настройками.</p>' +
        `<div class="split">${btn('export', icon('down', 18) + 'Экспорт') + btn('import', icon('up', 18) + 'Импорт')}</div><input id="backup" type="file" accept=".json,application/json" hidden>` +
        (blocked ? btn('original', 'Скачать исходные данные', 'wide') : '')
    )
  );
}
function preview() {
  try {
    const p = validatePlan(JSON.parse(draft.trim().replace(/^```(?:json)?\s*|\s*```$/gi, '')));
    const old = db.plan;
    const changes = [];
    if (JSON.stringify(old.phases) !== JSON.stringify(p.phases))
      changes.push(
        'Фазы · ' +
          p.phases
            .map((f) => f.from + '–' + f.to + ' ' + f.name + ' RPE ' + f.rpe + ' RIR ' + f.rir)
            .join(', ')
      );
    p.days.forEach((day, i) => {
      const before = old.days[i];
      if (day.name !== before.name || day.focus !== before.focus)
        changes.push(`День ${i + 1} · ${day.name} — ${day.focus}`);
      for (const x of before.exercises)
        if (!day.exercises.some((y) => y.id === x.id)) changes.push('Убрано · ' + x.name);
      day.exercises.forEach((x, j) => {
        const b = before.exercises.find((v) => x.id === v.id);
        const labels = {
          name: 'название',
          gear: 'снаряд',
          cable: 'блок',
          sets: 'подходы',
          min: 'минимум',
          max: 'максимум',
          rest: 'отдых',
          step: 'шаг',
          left: 'левая',
          tip: 'техника',
          lock: 'защита',
        };
        const delta = b
          ? Object.entries(labels)
              .filter(([k]) => x[k] !== b[k])
              .map(([k, t]) => t + ' ' + b[k] + ' → ' + x[k])
          : [];
        if (!b)
          changes.push(
            'Добавлено · ' +
              x.name +
              ' ' +
              x.sets +
              ' × ' +
              x.min +
              '–' +
              x.max +
              ' · ' +
              x.rest +
              ' с · ' +
              cables[x.cable] +
              ' · Левая: ' +
              x.left +
              (x.lock ? ' (блокировка)' : '')
          );
        else if (delta.length || b !== before.exercises[j])
          changes.push(`${i + 1}.${j + 1} ${x.name} · ${delta.join(', ') || 'изменился порядок'}`);
      });
    });
    if (!changes.length) return toast('План не изменился');
    confirmBox(
      'Изменения плана',
      changes.map((c) => note(c)).join('') +
        '<p>Обновятся тренировки без записей. История и настройки сохранятся.</p>',
      () => {
        db.plan = p;
        draft = '';
        graphIndex = 0;
        graphCable = null;
        changed('План применён');
      },
      'Применить план'
    );
  } catch (e) {
    $('#validation').innerHTML = note(
      e instanceof SyntaxError ? 'Ошибка JSON. Проверь кавычки, запятые и скобки.' : e.message,
      'miss'
    );
  }
}
function download(data) {
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ArmTrack-' + today() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
async function restore(file) {
  if (!file) return;
  try {
    check(file.size < 12e6, 'Слишком большой файл');
    const b = validateState(JSON.parse(await file.text()));
    confirmBox(
      'Восстановить копию?',
      note(
        'Записано дней: ' +
          Object.keys(b.logs).length +
          '. Старт: ' +
          b.start +
          '. Все текущие записи и настройки будут заменены.',
        'adapt'
      ),
      () => {
        try {
          localStorage.setItem(KEY, JSON.stringify(b));
        } catch {
          return toast('Недостаточно места. Данные не заменены.');
        }
        db = b;
        blocked = false;
        storageWarning = '';
        draft = '';
        graphIndex = 0;
        graphCable = null;
        go('home');
        toast('Копия восстановлена');
      },
      'Заменить данные'
    );
  } catch (e) {
    toast(e instanceof SyntaxError ? 'Файл не содержит корректный JSON' : e.message);
  }
}

// Таймер хранит метку окончания или остаток паузы.
let audio;
function unlockSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}
function ring() {
  try {
    navigator.vibrate?.([180, 80, 180]);
  } catch {}
  try {
    if (!audio) return;
    for (const [i, hz] of [660, 880].entries()) {
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime + i * 0.19;
      osc.frequency.value = hz;
      osc.connect(gain);
      gain.connect(audio.destination);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.start(t);
      osc.stop(t + 0.36);
    }
  } catch {}
}
function startTimer(seconds) {
  unlockSound();
  db.timer = { end: Date.now() + seconds * 1000, left: 0 };
  save();
  mini();
}
function remaining() {
  const t = db.timer;
  return t.end ? Math.max(0, t.end - Date.now()) : t.left;
}
function tick() {
  if (!db.timer) return;
  const sec = Math.ceil(remaining() / 1000);
  if (!sec) {
    db.timer = null;
    save();
    mini();
    ring();
    toast('Отдых завершён');
  } else if ($('#clock')) $('#clock').textContent = pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
}
function mini() {
  const d = today(),
    w = workout(d),
    l = log(d);
  const title = statuses[l.status] || w?.day.name || 'Восстановление';
  const sub = l.target
    ? 'На ' + format(l.target)
    : w
      ? `Сегодня · ${w.day.exercises.length} упр. · RPE ${w.phase.rpe}`
      : 'Сегодня · День отдыха';
  $('#mini').innerHTML = db.timer
    ? `<div class="timerLabel">${icon('timer')}<strong id="clock"></strong></div>${btn('addTime', '+15 с') + ib('pause', db.timer.end ? 'pause' : 'play', db.timer.end ? 'Пауза' : 'Старт', 'primary') + ib('reset', 'history', 'Сброс')}`
    : btn(
        'today',
        `<span class="disc">${icon(w ? 'today' : 'moon', 26)}</span><span class="song"><strong>${esc(title)}</strong><small>${esc(sub)}</small></span>`,
        'miniText'
      ) +
      ib('timer', 'timer', 'Таймер отдыха') +
      ib('today', l.status ? 'next' : 'play', 'Открыть сегодня', 'primary');
  if (db.timer) tick();
}
setInterval(tick, 500);
function timerBox() {
  show(
    'Таймер отдыха',
    `<div class="statusGrid">${[60, 90, 120, 150].map((n) => btn('rest:' + n, n + ' с')).join('')}</div>
    <label>Свой интервал, с<input type="number" id="duration" value="${draftTimer}" min="1" max="3600"></label>` +
      btn('rest', 'Запустить', 'primary wide')
  );
}

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'json') draft = el.value;
  if (el.id === 'customColor') {
    db.accent = el.value;
    palette();
  }
  if (el.id === 'pain') $('#painValue').textContent = el.value + ' / 10';
  if (el.id === 'sleep' && el.validity.valid) {
    const l = edit(date);
    l.sleep = el.value === '' ? null : +el.value;
    if (l.sleep == null || l.sleep >= 6) l.light = false;
    save();
    $('#sleepNote').innerHTML = sleepNote(date);
  }
});
document.addEventListener('change', (e) => {
  const el = e.target,
    t = el.dataset.toggle;
  if (t) {
    if (t === 'static') {
      if (current().a.rows.length) {
        el.checked = !el.checked;
        return toast('Режим фиксируется после первого подхода');
      }
      writeArm().static = el.checked;
    } else if (t === 'graphStatic') graphStatic = el.checked;
    else if (['list', 'black', 'protect'].includes(t)) db[t] = el.checked;
  } else if (el.dataset.drill != null) {
    const l = edit(page === 'table' ? today() : date),
      i = +el.dataset.drill;
    l.drills = (l.drills || []).filter((n) => n !== i);
    if (el.checked) l.drills.push(i);
  } else
    switch (el.id) {
      case 'pain':
        edit(date).pain = +el.value;
        break;
      case 'click':
        edit(date).click = el.checked;
        break;
      case 'sleep':
        if (!el.validity.valid) {
          el.reportValidity();
          return;
        }
        if (!log(date).light && $('#adapted')) {
          const focus = document.activeElement;
          render();
          if (focus?.id) document.getElementById(focus.id)?.focus();
        }
        return;
      case 'cable':
        if (current().a.rows.length) {
          el.value = current().a.cable;
          return toast('Блок фиксируется после первого подхода');
        }
        writeArm().cable = +el.value;
        break;
      case 'exerciseSelect':
        graphIndex = +el.value;
        graphCable = null;
        graphStatic = false;
        break;
      case 'graphCable':
        graphCable = +el.value;
        break;
      case 'customColor':
        db.accent = el.value;
        break;
      case 'backup':
        restore(el.files[0]);
        el.value = '';
        return;
      default:
        return;
    }
  save();
  render();
});
document.addEventListener('click', async (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close();
    return;
  }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const [a, v] = b.dataset.act.split(':');
  if (Object.hasOwn(names, a) && !['day', 'exercise'].includes(a)) return go(a);
  switch (a) {
    case 'open':
      return go(v === today() ? 'today' : 'day', v);
    case 'back':
      return back();
    case 'profile':
      return profile();
    case 'close':
      return modal.close();
    case 'confirm':
      return confirmAction();
    case 'filter':
      filter = +v;
      break;
    case 'list':
    case 'grid':
      db.list = a === 'list';
      break;
    case 'saveAthlete': {
      const age = $('#age'),
        category = $('#category');
      if (!age.reportValidity() || !category.reportValidity()) return;
      db.age = age.value ? age.valueAsNumber : null;
      db.category = category.value ? category.valueAsNumber : null;
      if (save()) toast('Профиль сохранён');
      return;
    }
    case 'color':
      db.accent = v;
      break;
    case 'cycle':
      return cycleBox();
    case 'pick':
      return b.classList.toggle('selected');
    case 'applyCycle':
      return applyCycle();
    case 'shift':
      return shiftBox();
    case 'applyShift':
      return shift();
    case 'jump':
      month = db.start.slice(0, 7) + '-01';
      break;
    case 'month': {
      const d = local(month);
      d.setMonth(d.getMonth() + Number(v));
      month = iso(d);
      break;
    }
    case 'status':
      return statusBox(v);
    case 'mark':
      if (v === 'miss')
        return show(
          'Причина пропуска',
          group(reasons.map((r, i) => row('reason:' + i, 'next', r)).join(''))
        );
      if (v === 'move') return moveBox();
      return mark(v);
    case 'reason':
      return mark('miss', reasons[+v]);
    case 'move':
      return moveTo(v || $('#destination').value);
    case 'clear': {
      const l = log(selectedDate);
      if (l.status === 'move') {
        const s = slot(l.target);
        if (
          !s ||
          s.w !== l.w ||
          s.type !== l.type ||
          slot(selectedDate) ||
          log(l.target).day ||
          log(l.target).status
        )
          return toast('Дата уже изменилась или есть записи');
        s.date = selectedDate;
      }
      delete l.status;
      delete l.target;
      delete l.reason;
      if (l.day && !Object.keys(l.items).length) {
        delete l.day;
        delete l.phase;
        delete l.type;
        delete l.w;
      }
      return changed('Отметка снята');
    }
    case 'zero':
      edit(date).pain = 0;
      break;
    case 'light':
      edit(date).light = !log(date).light;
      break;
    case 'editCheck':
      editingCheckin = date;
      render();
      return;
    case 'checkin':
      if (!$('#sleep').reportValidity()) return;
      if (log(date).pain == null) return toast('Укажи боль или нажми «Нет боли»');
      edit(date).checked = true;
      editingCheckin = null;
      if (save()) {
        render();
        toast('Чек-ин сохранён');
      }
      return;
    case 'finish':
      if (log(date).status) return statusBox(date);
      selectedDate = date;
      return confirmBox(
        'Завершить тренировку?',
        note(log(date).light ? 'Будет отмечено как адаптированная' : 'Будет отмечено как выполненная'),
        () => mark(log(date).light ? 'adapt' : 'done'),
        'Завершить'
      );
    case 'ex':
      if (log(date).status === 'move') return go('day', log(date).target);
      exerciseIndex = +v;
      hand = 'R';
      if (page === 'exercise') {
        render(true);
        window.scrollTo(0, 0);
        return;
      }
      return go('exercise', date);
    case 'hand':
      hand = v;
      break;
    case 'tip':
      return show('Техника', note(current().x.tip) + note('Левая · ' + current().x.left));
    case 'kg': {
      const input = $('#kg');
      input.value = Math.min(1500, Math.max(0, +(Number(input.value) + Number(v)).toFixed(2)));
      return;
    }
    case 'remove':
      return confirmBox(
        'Удалить подход?',
        note(rowText(current().a.rows[+v], current().x, current().a)),
        () => {
          writeArm().rows.splice(+v, 1);
          changed('Подход удалён');
        },
        'Удалить'
      );
    case 'timer':
      return timerBox();
    case 'rest': {
      const seconds = Number(v || $('#duration').value);
      if (!integer(seconds, 1, 3600)) return toast('Укажи от 1 до 3600 секунд');
      modal.close();
      draftTimer = seconds;
      startTimer(seconds);
      return;
    }
    case 'addTime':
      db.timer[db.timer.end ? 'end' : 'left'] += 15000;
      save();
      return tick();
    case 'pause': {
      unlockSound();
      const t = db.timer,
        left = remaining();
      db.timer = t.end ? { end: 0, left } : { end: Date.now() + left, left: 0 };
      save();
      return mini();
    }
    case 'reset':
      db.timer = null;
      save();
      return mini();
    case 'copy':
      try {
        await navigator.clipboard.writeText(report());
        toast('Отчёт скопирован');
      } catch {
        const el = $('#report');
        el.parentElement.open = true;
        el.select();
        toast('Выделено. Скопируй текст вручную.');
      }
      return;
    case 'editPlan':
      draft = JSON.stringify(db.plan, null, 2);
      $('#json').value = draft;
      $('#json').focus();
      return;
    case 'preview':
      return preview();
    case 'export':
      return download(JSON.stringify(db, null, 2));
    case 'original':
      try {
        return download(localStorage.getItem(KEY));
      } catch {
        return toast('Нет доступа к хранилищу');
      }
    case 'import':
      return $('#backup').click();
    default:
      return;
  }
  save();
  render();
});
let lastDate = today();
function resume() {
  tick();
  if (lastDate !== today()) {
    lastDate = today();
    if (page === 'today' || page === 'wrist') date = lastDate;
    if (!modal.open && page !== 'exercise') render();
    else mini();
  }
}
setInterval(resume, 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) resume();
});
render();
if (!blocked && !historyDates().length) save();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .catch(() => toast('Офлайн-кэш пока недоступен. Проверь подключение.'));
}
