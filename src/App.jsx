import { useState, useEffect, useRef } from 'react';
import {
  Calculator,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Send,
  Layers,
  FileSpreadsheet,
  Copy,
  Check,
  AlertCircle
} from 'lucide-react';

// ============================================================================
// ХУКИ: ЯЗЫК И prefers-reduced-motion
// ============================================================================
function detectInitialLang() {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'ru' || queryLang === 'en') return queryLang;
  if (window.location.hostname.includes('-ru')) return 'ru';
  return 'en';
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

// ============================================================================
// ТАРИФНАЯ СЕТКА И ЛОКАЛИЗАЦИЯ (RU / EN)
// ============================================================================
const AREA_PRESETS = [40, 65, 85, 110];
const MIN_AREA = 10;
const MAX_AREA = 1000;
const TOTAL_STEPS = 7;

const PRICING = {
  en: {
    baseRate: 120,
    surcharges: {
      condition: { prefinish: 0, demolition: 10, shell: 0 },
      tiles: { large: 20, standard: 0 },
      flooring: { laminate: 0, lvp: 10, hardwood: 20, tile: 20 }
    },
    formatCurrency: (val) => `$${val.toLocaleString('en-US')}`,
    formatRate: (val) => `$${val.toLocaleString('en-US')} / m²`,
    formatDelta: (val) =>
      val > 0 ? `+$${val.toLocaleString('en-US')} / m²` : '$0'
  },
  ru: {
    baseRate: 12000,
    surcharges: {
      condition: { prefinish: 0, demolition: 1000, shell: 0 },
      tiles: { large: 2000, standard: 0 },
      flooring: { laminate: 0, lvp: 1000, hardwood: 2000, tile: 2000 }
    },
    formatCurrency: (val) => `${val.toLocaleString('ru-RU')} ₽`,
    formatRate: (val) => `${val.toLocaleString('ru-RU')} ₽ / м²`,
    formatDelta: (val) =>
      val > 0 ? `+${val.toLocaleString('ru-RU')} ₽ / м²` : '0 ₽'
  }
};

const COPY = {
  en: {
    pageTitle: 'RenovCalc — Renovation Cost Estimator',
    brand: 'RenovCalc',
    demoTag: 'Demo',
    resetBtn: 'Reset',
    langAria: 'Language switcher',
    heroTitleStart: 'Calculate your renovation budget ',
    heroTitleAccent: 'in 60 seconds',
    heroSub:
      'Answer 7 short questions to get an itemized labor estimate based on floor area, prep work, tiling complexity, and flooring type.',
    stepOf: (s, t) => `Step ${s} of ${t}`,
    progressAria: 'Quiz completion progress',
    mobileEstimateLabel: 'Current estimate',
    unit: 'm²',
    backBtn: 'Back',
    nextBtn: 'Next',
    baseRateBadge: 'Base rate',
    calculatingTitle: 'Compiling itemized estimate...',
    steps: {
      areaTitle: 'What is the total floor area?',
      areaHint: 'Enter an approximate value between 10 and 1,000 m² or pick a common layout.',
      areaLabel: 'Floor area in square meters',
      areaPlaceholder: 'e.g. 65',
      areaError: 'Enter a floor area between 10 and 1,000 m².',
      housingTitle: 'What type of property is this?',
      housingOptions: [
        { id: 'new', label: 'New build (developer shell)' },
        { id: 'resale', label: 'Secondary market (resale)' }
      ],
      timelineTitle: 'When are you planning to start?',
      timelineOptions: [
        { id: 'urgent', label: 'Urgent (within a few days), tight schedule' },
        { id: 'weeks', label: 'Within 2–3 weeks, standard schedule' },
        { id: 'month', label: 'In a month or later, planning ahead' },
        { id: 'exploring', label: 'No fixed date yet, checking budget' }
      ],
      conditionTitle: 'What is the current condition of the space?',
      conditionOptions: [
        { id: 'prefinish', label: 'Pre-finished (screed & plaster ready)' },
        { id: 'demolition', label: 'Demolition & prep required' },
        { id: 'shell', label: 'Bare concrete walls (shell & core)' }
      ],
      tilesTitle: 'Do you need large-format tiling in wet zones?',
      tilesOptions: [
        { id: 'large', label: 'Yes, large-format porcelain tiles' },
        { id: 'standard', label: 'No, standard finish / not required' }
      ],
      flooringTitle: 'Which primary flooring material do you prefer?',
      flooringOptions: [
        { id: 'laminate', label: 'Seamless laminate' },
        { id: 'lvp', label: 'Luxury vinyl plank (LVP)' },
        { id: 'hardwood', label: 'Engineered hardwood' },
        { id: 'tile', label: 'Porcelain / ceramic tile zone' }
      ],
      contactTitle: 'Your estimate is ready',
      contactHint:
        'Enter a phone number, Telegram @username, or email to preview the formatted contractor lead.',
      contactLabel: 'Phone, @username, or email',
      contactPlaceholder: '+1 (555) 234-5678 or @username',
      contactError: 'Enter a phone number (7+ digits), Telegram @username, or valid email.',
      submitBtn: 'Show Final Estimate'
    },
    result: {
      title: 'Estimate Complete',
      areaLine: (a) => `Calculated for ${a} m² floor area`,
      budgetLabel: 'Estimated turnkey labor budget',
      footnote: (rate) =>
        `Includes finishing labor at ${rate} (±5% estimate range). Rough and finish materials are quoted separately.`,
      note: 'A structured lead summary is ready in the Telegram preview panel.',
      recalcBtn: 'Calculate Another Property'
    },
    formula: {
      title: 'Live Pricing Formula',
      base: 'Base finishing tariff',
      demolition: 'Demolition & prep',
      tiles: 'Large-format tiling',
      flooring: 'Flooring complexity',
      subtotal: (a) => `Subtotal (${a} m²)`
    },
    payload: {
      title: 'Telegram Lead Preview',
      statusDraft: 'Draft',
      statusReady: 'Ready',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      header: 'NEW RENOVATION ESTIMATE LEAD',
      area: 'Area',
      property: 'Property',
      timeline: 'Timeline',
      condition: 'Condition',
      tiles: 'Tiling',
      flooring: 'Flooring',
      budget: 'Budget',
      contact: 'Contact',
      notSelected: 'Not selected',
      awaitingContact: 'Awaiting step 7',
      webhookNote: 'Sandbox preview — ready for Google Apps Script / Telegram Bot webhook'
    }
  },
  ru: {
    pageTitle: 'RenovCalc — Калькулятор стоимости ремонта',
    brand: 'RenovCalc',
    demoTag: 'Демо',
    resetBtn: 'Сбросить',
    langAria: 'Выбор языка',
    heroTitleStart: 'Рассчитайте бюджет ремонта ',
    heroTitleAccent: 'за 60 секунд',
    heroSub:
      'Ответьте на 7 коротких вопросов и получите предварительную смету работ с учётом площади, подготовки стен, плитки и напольных покрытий.',
    stepOf: (s, t) => `Шаг ${s} из ${t}`,
    progressAria: 'Прогресс заполнения калькулятора',
    mobileEstimateLabel: 'Текущий расчёт',
    unit: 'м²',
    backBtn: 'Назад',
    nextBtn: 'Далее',
    baseRateBadge: 'Базовый тариф',
    calculatingTitle: 'Собираем предварительную смету...',
    steps: {
      areaTitle: 'Какая общая площадь помещения по полу?',
      areaHint: 'Укажите площадь от 10 до 1 000 м² или выберите типовой вариант.',
      areaLabel: 'Общая площадь в квадратных метрах',
      areaPlaceholder: 'Например, 65',
      areaError: 'Укажите корректную площадь от 10 до 1 000 м².',
      housingTitle: 'Какой тип жилья?',
      housingOptions: [
        { id: 'new', label: 'Новостройка (от застройщика)' },
        { id: 'resale', label: 'Вторичное жильё' }
      ],
      timelineTitle: 'Когда планируете начинать ремонт?',
      timelineOptions: [
        { id: 'urgent', label: 'Срочно (в ближайшие дни), сжатые сроки' },
        { id: 'weeks', label: 'Через 2–3 недели, стандартный график' },
        { id: 'month', label: 'Через месяц или позже, планируем заранее' },
        { id: 'exploring', label: 'Точной даты нет, прицениваюсь к бюджету' }
      ],
      conditionTitle: 'В каком состоянии сейчас помещение?',
      conditionOptions: [
        { id: 'prefinish', label: 'Предчистовая (стяжка и штукатурка готовы)' },
        { id: 'demolition', label: 'Нужен демонтаж и подготовка' },
        { id: 'shell', label: 'Бетонные стены (без отделки)' }
      ],
      tilesTitle: 'Нужна ли укладка крупноформатной плитки?',
      tilesOptions: [
        { id: 'large', label: 'Да, крупноформатный керамогранит' },
        { id: 'standard', label: 'Нет, стандартная отделка / не требуется' }
      ],
      flooringTitle: 'Какое напольное покрытие планируете?',
      flooringOptions: [
        { id: 'laminate', label: 'Ламинат единым контуром' },
        { id: 'lvp', label: 'Кварцвинил (SPC / LVT)' },
        { id: 'hardwood', label: 'Инженерная доска' },
        { id: 'tile', label: 'Керамогранит / плитка по полу' }
      ],
      contactTitle: 'Смета почти готова',
      contactHint:
        'Укажите телефон, @username в Telegram или email, чтобы сформировать готовую карточку заявки.',
      contactLabel: 'Телефон, @username или email',
      contactPlaceholder: '+7 (999) 123-45-67 или @username',
      contactError: 'Укажите телефон (от 7 цифр), @username в Telegram или корректный email.',
      submitBtn: 'Показать итоговую смету'
    },
    result: {
      title: 'Смета сформирована',
      areaLine: (a) => `Расчёт для площади ${a} м²`,
      budgetLabel: 'Ориентировочный бюджет работ под ключ',
      footnote: (rate) =>
        `Учтены отделочные работы по тарифу ${rate} (погрешность ±5%). Черновые и чистовые материалы считаются отдельно.`,
      note: 'Структурированная заявка собрана в блоке предпросмотра для Telegram.',
      recalcBtn: 'Рассчитать другой объект'
    },
    formula: {
      title: 'Живая формула расчёта',
      base: 'Базовый тариф отделки',
      demolition: 'Демонтаж и подготовка',
      tiles: 'Крупноформатная плитка',
      flooring: 'Сложность напольного покрытия',
      subtotal: (a) => `Итого (${a} м²)`
    },
    payload: {
      title: 'Заявка для Telegram',
      statusDraft: 'Черновик',
      statusReady: 'Сформировано',
      copyBtn: 'Скопировать',
      copiedBtn: 'Скопировано',
      header: 'НОВАЯ ЗАЯВКА НА РАСЧЁТ РЕМОНТА',
      area: 'Площадь',
      property: 'Тип жилья',
      timeline: 'Сроки',
      condition: 'Состояние',
      tiles: 'Плитка',
      flooring: 'Пол',
      budget: 'Бюджет',
      contact: 'Контакт',
      notSelected: 'Не выбрано',
      awaitingContact: 'Ожидание шага 7',
      webhookNote: 'Демо-режим — готово к отправке через Google Apps Script / Telegram Bot'
    }
  }
};

function isValidContact(raw) {
  const val = raw.trim();
  if (!val) return false;
  if (/^@[a-zA-Z0-9_]{4,32}$/.test(val)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return true;
  const digits = val.replace(/\D/g, '');
  if (digits.length >= 7 && /^[+\d\s()\-]{7,25}$/.test(val)) return true;
  return false;
}

export default function App() {
  const [lang, setLang] = useState(detectInitialLang);
  const [step, setStep] = useState(1);
  const [area, setArea] = useState('65');
  const [areaError, setAreaError] = useState('');
  const [housingId, setHousingId] = useState('');
  const [timelineId, setTimelineId] = useState('');
  const [conditionId, setConditionId] = useState('');
  const [tilesId, setTilesId] = useState('');
  const [flooringId, setFlooringId] = useState('');
  const [contact, setContact] = useState('');
  const [contactError, setContactError] = useState('');

  const [isCalculating, setIsCalculating] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const reducedMotion = usePrefersReducedMotion();
  const calcTimerRef = useRef(null);

  const t = COPY[lang];
  const p = PRICING[lang];

  // Синхронизируем <html lang> и <title>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = COPY[lang].pageTitle;
  }, [lang]);

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (calcTimerRef.current) clearTimeout(calcTimerRef.current);
    };
  }, []);

  const clearPendingTimer = () => {
    if (calcTimerRef.current) {
      clearTimeout(calcTimerRef.current);
      calcTimerRef.current = null;
    }
  };

  // Расчёт стоимости по стабильным ID
  const parsedArea = parseInt(area, 10);
  const validArea = !Number.isNaN(parsedArea) ? parsedArea : 0;
  const demolitionDelta = conditionId ? p.surcharges.condition[conditionId] || 0 : 0;
  const tilesDelta = tilesId ? p.surcharges.tiles[tilesId] || 0 : 0;
  const flooringDelta = flooringId ? p.surcharges.flooring[flooringId] || 0 : 0;

  const pricePerMeter = p.baseRate + demolitionDelta + tilesDelta + flooringDelta;
  const totalEstimate = validArea * pricePerMeter;
  const rangeMin = Math.round(totalEstimate * 0.95);
  const rangeMax = Math.round(totalEstimate * 1.05);

  const getOptionLabel = (list, id) =>
    list.find((item) => item.id === id)?.label || '';

  const housingLabel = getOptionLabel(t.steps.housingOptions, housingId);
  const timelineLabel = getOptionLabel(t.steps.timelineOptions, timelineId);
  const conditionLabel = getOptionLabel(t.steps.conditionOptions, conditionId);
  const tilesLabel = getOptionLabel(t.steps.tilesOptions, tilesId);
  const flooringLabel = getOptionLabel(t.steps.flooringOptions, flooringId);

  const canAdvanceStep = () => {
    if (step === 1) return validArea >= MIN_AREA && validArea <= MAX_AREA;
    if (step === 2) return Boolean(housingId);
    if (step === 3) return Boolean(timelineId);
    if (step === 4) return Boolean(conditionId);
    if (step === 5) return Boolean(tilesId);
    if (step === 6) return Boolean(flooringId);
    return false;
  };

  const nextStep = () => setStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
  const prevStep = () => {
    setContactError('');
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleAreaSubmit = (e) => {
    e.preventDefault();
    if (validArea < MIN_AREA || validArea > MAX_AREA) {
      setAreaError(t.steps.areaError);
      return;
    }
    setAreaError('');
    nextStep();
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    if (!isValidContact(contact)) {
      setContactError(t.steps.contactError);
      return;
    }
    setContactError('');
    clearPendingTimer();

    if (reducedMotion) {
      setIsSubmitted(true);
      return;
    }

    setIsCalculating(true);
    calcTimerRef.current = setTimeout(() => {
      setIsCalculating(false);
      setIsSubmitted(true);
      calcTimerRef.current = null;
    }, 420);
  };

  const handleReset = () => {
    clearPendingTimer();
    setStep(1);
    setArea('65');
    setAreaError('');
    setHousingId('');
    setTimelineId('');
    setConditionId('');
    setTilesId('');
    setFlooringId('');
    setContact('');
    setContactError('');
    setIsCalculating(false);
    setIsSubmitted(false);
  };

  const plainPayloadText = [
    t.payload.header,
    `${t.payload.area}: ${validArea} ${t.unit}`,
    `${t.payload.property}: ${housingLabel || t.payload.notSelected}`,
    `${t.payload.timeline}: ${timelineLabel || t.payload.notSelected}`,
    `${t.payload.condition}: ${conditionLabel || t.payload.notSelected}`,
    `${t.payload.tiles}: ${tilesLabel || t.payload.notSelected}`,
    `${t.payload.flooring}: ${flooringLabel || t.payload.notSelected}`,
    `${t.payload.budget}: ${p.formatCurrency(rangeMin)} – ${p.formatCurrency(rangeMax)}`,
    `${t.payload.contact}: ${contact.trim() || t.payload.awaitingContact}`
  ].join('\n');

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(plainPayloadText);
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      // Clipboard API может быть недоступен в незащищённом контексте
    }
  };

  const progressPercent = isSubmitted
    ? 100
    : Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-[#090a0d] text-zinc-100 relative overflow-x-clip">
      {/* Компактная однострочная липкая шапка */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#090a0d]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5b841]/12 border border-[#f5b841]/30 text-[#f5b841]">
              <Calculator size={17} />
            </span>
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
              {t.brand}
            </span>
            <span className="hidden sm:inline-flex rounded-md border border-[#f5b841]/30 bg-[#f5b841]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#fbd37d]">
              {t.demoTag}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={t.langAria}
              className="flex items-center rounded-xl border border-white/10 bg-white/[0.03] p-0.5 text-[11px] font-mono font-semibold"
            >
              {['en', 'ru'].map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={lang === code}
                  onClick={() => {
                    setLang(code);
                    setAreaError('');
                    setContactError('');
                  }}
                  className={`min-h-[34px] min-w-[32px] rounded-lg px-2 uppercase transition-colors cursor-pointer ${
                    lang === code
                      ? 'bg-zinc-100 text-[#090a0d]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-3 min-h-[38px] text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>{t.resetBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Основной контент */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-12 pb-20">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1] text-balance">
            {t.heroTitleStart}
            <span className="text-[#f5b841]">{t.heroTitleAccent}</span>
          </h1>
          <p className="mt-3 text-zinc-400 text-sm sm:text-base leading-relaxed">
            {t.heroSub}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ЛЕВАЯ КОЛОНКА: 7-шаговый квиз */}
          <section className="lg:col-span-7 rounded-2xl border border-white/[0.09] bg-[#111318] p-5 sm:p-8 shadow-2xl min-h-[420px] flex flex-col justify-between">
            {/* Короткий переход расчёта */}
            {isCalculating && (
              <div className="my-auto text-center space-y-4 py-14" aria-live="polite">
                <div className="relative w-12 h-12 mx-auto">
                  <div className="absolute inset-0 border-2 border-white/10 rounded-full" />
                  <div className="absolute inset-0 border-2 border-t-[#f5b841] rounded-full animate-spin" />
                </div>
                <p className="text-sm font-semibold text-zinc-200">
                  {t.calculatingTitle}
                </p>
              </div>
            )}

            {/* Шаги калькулятора */}
            {!isCalculating && !isSubmitted && (
              <>
                <div>
                  {/* Компактная живая сумма на мобильном/планшете */}
                  <div className="lg:hidden mb-5 pb-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2 text-xs">
                    <span className="text-zinc-400">{t.mobileEstimateLabel}</span>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="text-zinc-400">{p.formatRate(pricePerMeter)}</span>
                      <span className="font-bold text-[#f5b841]">
                        {p.formatCurrency(totalEstimate)}
                      </span>
                    </div>
                  </div>

                  {/* Прогресс-бар */}
                  <div
                    role="progressbar"
                    aria-label={t.progressAria}
                    aria-valuenow={progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="w-full bg-white/10 h-1.5 rounded-full mb-4 overflow-hidden"
                  >
                    <div
                      className="bg-[#f5b841] h-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono mb-5 tabular-nums">
                    <span className="font-semibold text-[#fbd37d]">
                      {t.stepOf(step, TOTAL_STEPS)}
                    </span>
                    <span className="text-zinc-400">{progressPercent}%</span>
                  </div>

                  {/* ШАГ 1: Площадь */}
                  {step === 1 && (
                    <form id="step-area-form" onSubmit={handleAreaSubmit} noValidate>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        {t.steps.areaTitle}
                      </h2>
                      <p className="mt-1.5 text-sm text-zinc-400">
                        {t.steps.areaHint}
                      </p>

                      <div className="mt-5 max-w-xs">
                        <label
                          htmlFor="area-input"
                          className="block text-xs font-medium text-zinc-400 mb-2"
                        >
                          {t.steps.areaLabel}
                        </label>
                        <div className="relative">
                          <input
                            id="area-input"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={area}
                            aria-invalid={Boolean(areaError)}
                            aria-describedby={areaError ? 'area-error' : undefined}
                            onChange={(e) => {
                              const clean = e.target.value.replace(/\D/g, '').slice(0, 4);
                              setArea(clean);
                              if (areaError) setAreaError('');
                            }}
                            placeholder={t.steps.areaPlaceholder}
                            className={`w-full rounded-xl border bg-[#090a0d] px-4 py-3.5 pr-12 text-lg font-bold font-mono tabular-nums text-white placeholder-zinc-500 transition-colors ${
                              areaError
                                ? 'border-rose-400'
                                : 'border-white/15 focus:border-[#f5b841]'
                            }`}
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-mono text-zinc-400 pointer-events-none">
                            {t.unit}
                          </span>
                        </div>

                        {areaError && (
                          <p
                            id="area-error"
                            role="alert"
                            className="mt-2 flex items-center gap-1.5 text-xs text-rose-300"
                          >
                            <AlertCircle size={14} className="shrink-0" />
                            <span>{areaError}</span>
                          </p>
                        )}
                      </div>

                      {/* Быстрые пресеты площади */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {AREA_PRESETS.map((preset) => {
                          const isSelected = validArea === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setArea(String(preset));
                                setAreaError('');
                              }}
                              className={`min-h-[40px] rounded-xl border px-3.5 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#f5b841] bg-[#f5b841]/15 text-[#fbd37d]'
                                  : 'border-white/10 bg-[#090a0d]/60 text-zinc-300 hover:border-white/25'
                              }`}
                            >
                              {preset} {t.unit}
                            </button>
                          );
                        })}
                      </div>
                    </form>
                  )}

                  {/* ШАГ 2: Тип жилья */}
                  {step === 2 && (
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-5">
                        {t.steps.housingTitle}
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {t.steps.housingOptions.map((opt) => {
                          const selected = housingId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setHousingId(opt.id);
                                nextStep();
                              }}
                              className={`min-h-[60px] p-4 rounded-xl border text-left font-semibold text-sm transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#f5b841] bg-[#f5b841]/12 text-white'
                                  : 'border-white/10 bg-[#090a0d]/60 text-zinc-200 hover:border-white/25'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ШАГ 3: Сроки */}
                  {step === 3 && (
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-5">
                        {t.steps.timelineTitle}
                      </h2>
                      <div className="grid grid-cols-1 gap-2.5">
                        {t.steps.timelineOptions.map((opt) => {
                          const selected = timelineId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setTimelineId(opt.id);
                                nextStep();
                              }}
                              className={`min-h-[52px] px-4 py-3.5 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#f5b841] bg-[#f5b841]/12 text-white'
                                  : 'border-white/10 bg-[#090a0d]/60 text-zinc-200 hover:border-white/25'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ШАГ 4: Состояние */}
                  {step === 4 && (
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-5">
                        {t.steps.conditionTitle}
                      </h2>
                      <div className="grid grid-cols-1 gap-2.5">
                        {t.steps.conditionOptions.map((opt) => {
                          const selected = conditionId === opt.id;
                          const delta = p.surcharges.condition[opt.id];
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setConditionId(opt.id);
                                nextStep();
                              }}
                              className={`min-h-[56px] p-4 rounded-xl border text-left flex flex-wrap items-center justify-between gap-2 font-semibold text-sm transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#f5b841] bg-[#f5b841]/12 text-white'
                                  : 'border-white/10 bg-[#090a0d]/60 text-zinc-200 hover:border-white/25'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span
                                className={`font-mono text-xs tabular-nums ${
                                  delta > 0 ? 'text-[#fbd37d]' : 'text-zinc-400'
                                }`}
                              >
                                {delta > 0 ? p.formatDelta(delta) : t.baseRateBadge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ШАГ 5: Плитка */}
                  {step === 5 && (
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-5">
                        {t.steps.tilesTitle}
                      </h2>
                      <div className="grid grid-cols-1 gap-3">
                        {t.steps.tilesOptions.map((opt) => {
                          const selected = tilesId === opt.id;
                          const delta = p.surcharges.tiles[opt.id];
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setTilesId(opt.id);
                                nextStep();
                              }}
                              className={`min-h-[60px] p-4 rounded-xl border text-left flex flex-wrap items-center justify-between gap-2 font-semibold text-sm transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#f5b841] bg-[#f5b841]/12 text-white'
                                  : 'border-white/10 bg-[#090a0d]/60 text-zinc-200 hover:border-white/25'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span
                                className={`font-mono text-xs tabular-nums ${
                                  delta > 0 ? 'text-[#fbd37d]' : 'text-zinc-400'
                                }`}
                              >
                                {delta > 0 ? p.formatDelta(delta) : t.baseRateBadge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ШАГ 6: Напольное покрытие */}
                  {step === 6 && (
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-5">
                        {t.steps.flooringTitle}
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {t.steps.flooringOptions.map((opt) => {
                          const selected = flooringId === opt.id;
                          const delta = p.surcharges.flooring[opt.id];
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setFlooringId(opt.id);
                                nextStep();
                              }}
                              className={`min-h-[76px] p-4 rounded-xl border text-left flex flex-col justify-between gap-2 font-semibold text-sm transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#f5b841] bg-[#f5b841]/12 text-white'
                                  : 'border-white/10 bg-[#090a0d]/60 text-zinc-200 hover:border-white/25'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span
                                className={`font-mono text-xs tabular-nums ${
                                  delta > 0 ? 'text-[#fbd37d]' : 'text-zinc-400'
                                }`}
                              >
                                {delta > 0 ? p.formatDelta(delta) : t.baseRateBadge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ШАГ 7: Контакт (с валидацией и рабочей кнопкой «Назад» ниже) */}
                  {step === 7 && (
                    <form id="step-contact-form" onSubmit={handleFinalSubmit} noValidate className="space-y-4">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                          {t.steps.contactTitle}
                        </h2>
                        <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                          {t.steps.contactHint}
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-input"
                          className="block text-xs font-medium text-zinc-400 mb-2"
                        >
                          {t.steps.contactLabel}
                        </label>
                        <input
                          id="contact-input"
                          type="text"
                          autoComplete="tel"
                          value={contact}
                          aria-invalid={Boolean(contactError)}
                          aria-describedby={contactError ? 'contact-error' : undefined}
                          onChange={(e) => {
                            setContact(e.target.value);
                            if (contactError) setContactError('');
                          }}
                          placeholder={t.steps.contactPlaceholder}
                          className={`w-full rounded-xl border bg-[#090a0d] px-4 py-3.5 text-sm font-medium text-white placeholder-zinc-500 transition-colors ${
                            contactError
                              ? 'border-rose-400'
                              : 'border-white/15 focus:border-[#f5b841]'
                          }`}
                        />
                        {contactError && (
                          <p
                            id="contact-error"
                            role="alert"
                            className="mt-2 flex items-center gap-1.5 text-xs text-rose-300"
                          >
                            <AlertCircle size={14} className="shrink-0" />
                            <span>{contactError}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#f5b841] hover:bg-[#fbd37d] text-[#090a0d] text-sm font-extrabold transition-colors cursor-pointer"
                      >
                        <Send size={15} />
                        <span>{t.steps.submitBtn}</span>
                      </button>
                    </form>
                  )}
                </div>

                {/* Навигация по шагам (включая «Назад» на шаге 7 и «Далее» на шагах 2–6 при возврате) */}
                <div className="flex items-center justify-between gap-3 mt-8 pt-5 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={step === 1}
                    className={`min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                      step === 1
                        ? 'text-zinc-600 cursor-not-allowed'
                        : 'text-zinc-300 hover:text-white cursor-pointer'
                    }`}
                  >
                    <ArrowLeft size={14} />
                    <span>{t.backBtn}</span>
                  </button>

                  {step === 1 && (
                    <button
                      type="submit"
                      form="step-area-form"
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#f5b841] hover:bg-[#fbd37d] text-[#090a0d] px-5 text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      <span>{t.nextBtn}</span>
                      <ArrowRight size={14} />
                    </button>
                  )}

                  {step > 1 && step < TOTAL_STEPS && canAdvanceStep() && (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-white px-4 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>{t.nextBtn}</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Финальный экран сметы */}
            {isSubmitted && !isCalculating && (
              <div className="my-auto py-4 space-y-6">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-400/12 border border-emerald-400/30 text-emerald-300">
                    <CheckCircle2 size={22} />
                  </span>
                  <div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight">
                      {t.result.title}
                    </h2>
                    <p className="text-xs font-mono text-zinc-400 tabular-nums">
                      {t.result.areaLine(validArea)}
                    </p>
                  </div>
                </div>

                <div className="border-y border-white/[0.08] py-5 space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    {t.result.budgetLabel}
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#f5b841] font-mono tabular-nums tracking-tight">
                    {p.formatCurrency(rangeMin)} – {p.formatCurrency(rangeMax)}
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed pt-1">
                    {t.result.footnote(p.formatRate(pricePerMeter))}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-zinc-300 leading-relaxed max-w-md">
                    {t.result.note}
                  </p>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] px-4 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>{t.result.recalcBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* ПРАВАЯ КОЛОНКА: Живая формула и предпросмотр заявки */}
          <aside className="lg:col-span-5 space-y-5">
            {/* Живая формула расчёта */}
            <div className="rounded-2xl border border-white/[0.09] bg-[#111318] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5 mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-2">
                  <Layers size={15} className="text-[#f5b841]" />
                  <span>{t.formula.title}</span>
                </h2>
                <span className="font-mono text-xs font-bold text-[#f5b841] tabular-nums">
                  {p.formatRate(pricePerMeter)}
                </span>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-zinc-300">{t.formula.base}</dt>
                  <dd className="font-mono text-zinc-200 tabular-nums">
                    {p.formatRate(p.baseRate)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-zinc-400">{t.formula.demolition}</dt>
                  <dd
                    className={`font-mono tabular-nums ${
                      demolitionDelta > 0
                        ? 'text-emerald-300 font-semibold'
                        : 'text-zinc-400'
                    }`}
                  >
                    {p.formatDelta(demolitionDelta)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-zinc-400">{t.formula.tiles}</dt>
                  <dd
                    className={`font-mono tabular-nums ${
                      tilesDelta > 0
                        ? 'text-emerald-300 font-semibold'
                        : 'text-zinc-400'
                    }`}
                  >
                    {p.formatDelta(tilesDelta)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-zinc-400">{t.formula.flooring}</dt>
                  <dd
                    className={`font-mono tabular-nums ${
                      flooringDelta > 0
                        ? 'text-emerald-300 font-semibold'
                        : 'text-zinc-400'
                    }`}
                  >
                    {p.formatDelta(flooringDelta)}
                  </dd>
                </div>

                <div className="pt-3.5 mt-3 border-t border-white/[0.08] flex items-center justify-between gap-2 text-sm font-bold text-white">
                  <dt className="tabular-nums">{t.formula.subtotal(validArea)}</dt>
                  <dd className="font-mono text-[#f5b841] tabular-nums">
                    {p.formatCurrency(totalEstimate)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Предпросмотр заявки для Telegram (без эмодзи, Sparkles и вложенных рамок) */}
            <div className="rounded-2xl border border-white/[0.09] bg-[#111318] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5 mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-2">
                  <Send size={14} className="text-[#f5b841]" />
                  <span>{t.payload.title}</span>
                </h2>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                      isSubmitted
                        ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30'
                        : 'bg-white/[0.04] text-zinc-400 border border-white/10'
                    }`}
                  >
                    {isSubmitted ? t.payload.statusReady : t.payload.statusDraft}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-2.5 min-h-[28px] font-mono text-[10px] font-semibold text-zinc-200 transition-colors cursor-pointer"
                  >
                    {copiedPayload ? (
                      <>
                        <Check size={11} className="text-emerald-300" />
                        <span className="text-emerald-300">{t.payload.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={11} className="text-zinc-400" />
                        <span>{t.payload.copyBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="font-mono text-xs leading-relaxed text-zinc-300 space-y-1.5 tabular-nums">
                <p className="text-[#f5b841] font-bold">{t.payload.header}</p>
                <p>
                  <span className="text-zinc-400">{t.payload.area}:</span>{' '}
                  {validArea} {t.unit}
                </p>
                <p>
                  <span className="text-zinc-400">{t.payload.property}:</span>{' '}
                  {housingLabel || t.payload.notSelected}
                </p>
                <p>
                  <span className="text-zinc-400">{t.payload.timeline}:</span>{' '}
                  {timelineLabel || t.payload.notSelected}
                </p>
                <p>
                  <span className="text-zinc-400">{t.payload.condition}:</span>{' '}
                  {conditionLabel || t.payload.notSelected}
                </p>
                <p>
                  <span className="text-zinc-400">{t.payload.tiles}:</span>{' '}
                  {tilesLabel || t.payload.notSelected}
                </p>
                <p>
                  <span className="text-zinc-400">{t.payload.flooring}:</span>{' '}
                  {flooringLabel || t.payload.notSelected}
                </p>
                <p className="pt-1 text-emerald-300 font-bold">
                  {t.payload.budget}: {p.formatCurrency(rangeMin)} – {p.formatCurrency(rangeMax)}
                </p>
                <p className="text-zinc-200">
                  <span className="text-zinc-400">{t.payload.contact}:</span>{' '}
                  {contact.trim() || t.payload.awaitingContact}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center gap-2 text-[11px] text-zinc-400">
                <FileSpreadsheet size={13} className="shrink-0" />
                <span>{t.payload.webhookNote}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}