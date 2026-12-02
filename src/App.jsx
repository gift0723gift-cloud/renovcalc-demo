import { useState } from 'react';
import {
  Calculator,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Send,
  Sparkles,
  Layers,
  FileSpreadsheet
} from 'lucide-react';

export default function App() {
  const [step, setStep] = useState(1);
  const [area, setArea] = useState('65');
  const [housingType, setHousingType] = useState('');
  const [timeline, setTimeline] = useState('');
  const [condition, setCondition] = useState('');
  const [tilesNeeded, setTilesNeeded] = useState('');
  const [flooring, setFlooring] = useState('');
  const [contact, setContact] = useState('');

  const [isCalculating, setIsCalculating] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const totalSteps = 7;

  const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  // Dynamic cost per sq.m calculation
  const getPricePerMeter = () => {
    let price = 120; // Base labor tariff per sq.m

    if (condition === 'Demolition & prep required') {
      price += 10;
    }

    if (tilesNeeded === 'Yes, large-format porcelain tiles') {
      price += 20;
    }

    if (flooring === 'Engineered hardwood' || flooring === 'Porcelain / Ceramic tile zone') {
      price += 20;
    } else if (flooring === 'Luxury vinyl plank (LVP)') {
      price += 10;
    }

    return price;
  };

  const currentArea = parseFloat(area) || 0;
  const pricePerMeter = getPricePerMeter();
  const totalEstimate = currentArea * pricePerMeter;
  const rangeMin = Math.round(totalEstimate * 0.95);
  const rangeMax = Math.round(totalEstimate * 1.05);

  const runCalculationAnimation = () => {
    setIsCalculating(true);

    const statuses = [
      'Analyzing total floor area and room geometry...',
      'Calculating tile adhesive & waterproofing allowances...',
      'Estimating expansion gaps for seamless flooring...',
      'Checking lead surveyor availability...',
      'Locking in your 5% estimate discount...'
    ];

    setLoadingText(statuses[0]);

    statuses.forEach((text, index) => {
      setTimeout(() => {
        setLoadingText(text);
        if (index === statuses.length - 1) {
          setTimeout(() => {
            setIsCalculating(false);
            setIsSubmitted(true);
          }, 900);
        }
      }, index * 700);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCalculationAnimation();
  };

  const handleReset = () => {
    setStep(1);
    setArea('65');
    setHousingType('');
    setTimeline('');
    setCondition('');
    setTilesNeeded('');
    setFlooring('');
    setContact('');
    setIsCalculating(false);
    setIsSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-[#09090d] text-stone-100 relative overflow-x-hidden selection:bg-amber-500 selection:text-slate-950">
      {/* Ambient Background Glow */}
      <div className="fixed -top-32 -left-24 w-96 h-96 rounded-full bg-amber-500/15 blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-indigo-500/10 blur-[140px] pointer-events-none" />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0c0c12]/80 backdrop-blur-xl px-4 py-3">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Calculator size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-white">
                  RenovCalc — Smart Cost Estimator
                </h1>
                <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  Interactive Demo
                </span>
              </div>
              <p className="text-xs text-stone-400">
                7-Step Dynamic Pricing Quiz → Google Apps Script Webhook → Telegram Lead Notification
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-stone-300 transition-colors"
          >
            <RotateCcw size={13} />
            <span>Reset Quiz</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Calculate your renovation budget{' '}
            <span className="text-amber-400">in 60 seconds</span>
          </h2>
          <p className="mt-3 text-stone-400 text-sm sm:text-base">
            Answer 7 quick questions to get an itemized labor estimate based on floor area, prep work, tiling complexity, and flooring type.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: 7-Step Quiz Card (7 cols) */}
          <section className="lg:col-span-7 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-9 shadow-2xl min-h-[420px] flex flex-col justify-center">
            {/* Calculation Loader */}
            {isCalculating && (
              <div className="text-center space-y-6 py-10">
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 border-4 border-white/10 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-amber-400 border-r-amber-400 rounded-full animate-spin" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-black text-amber-400 uppercase tracking-wider animate-pulse">
                    Running Engineering Estimate
                  </h3>
                  <p className="text-sm text-stone-400 max-w-md mx-auto h-10">
                    {loadingText}
                  </p>
                </div>
              </div>
            )}

            {/* Wizard Steps */}
            {!isCalculating && !isSubmitted && (
              <>
                <div className="w-full bg-white/10 h-1.5 rounded-full mb-6 overflow-hidden">
                  <div
                    className="bg-amber-400 h-full transition-all duration-300"
                    style={{ width: `${(step / totalSteps) * 100}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
                  <span>
                    Step {step} of {totalSteps}
                  </span>
                  <span className="text-stone-500 font-mono">
                    {Math.round((step / totalSteps) * 100)}%
                  </span>
                </div>

                {step === 1 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      What is the total floor area of the property?
                    </h3>
                    <p className="text-xs text-stone-400 mb-6">
                      Enter approximate square meters to calculate base labor volume.
                    </p>
                    <div className="relative max-w-xs">
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={area}
                        onChange={(e) => setArea(e.target.value.replace(/\D/g, ''))}
                        placeholder="e.g. 65"
                        className="w-full bg-black/50 border border-white/15 rounded-2xl px-5 py-4 text-white placeholder-stone-600 focus:outline-none focus:border-amber-400 font-bold text-lg"
                      />
                      <span className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-400 font-bold pointer-events-none">
                        m²
                      </span>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6">
                      Is this a new build or a secondary market property?
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {['New build (Developer shell)', 'Secondary market (Resale)'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setHousingType(type);
                            nextStep();
                          }}
                          className={`p-5 rounded-2xl border text-left font-bold text-sm transition ${
                            housingType === type
                              ? 'border-amber-400 bg-amber-400/15 text-white'
                              : 'border-white/10 bg-black/40 text-stone-200 hover:border-white/25'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6">
                      When are you planning to start the renovation?
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      {[
                        'Urgent (within a few days), tight deadline',
                        'Within 2–3 weeks, standard schedule',
                        'In 1 month or later, planning ahead',
                        'No fixed date yet, exploring budget options'
                      ].map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => {
                            setTimeline(time);
                            nextStep();
                          }}
                          className={`p-4 rounded-2xl border text-left text-sm font-medium transition ${
                            timeline === time
                              ? 'border-amber-400 bg-amber-400/15 text-white'
                              : 'border-white/10 bg-black/40 text-stone-200 hover:border-white/25'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6">
                      What is the current condition of the space?
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { label: 'Pre-finished / Screed & plaster ready', badge: 'Base rate' },
                        { label: 'Demolition & prep required', badge: '+$10 / m²' },
                        { label: 'Bare concrete walls (Shell & core)', badge: 'Base rate' }
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setCondition(item.label);
                            nextStep();
                          }}
                          className={`p-4 rounded-2xl border text-left flex items-center justify-between font-bold text-sm transition ${
                            condition === item.label
                              ? 'border-amber-400 bg-amber-400/15 text-white'
                              : 'border-white/10 bg-black/40 text-stone-200 hover:border-white/25'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="text-[11px] font-mono rounded-lg bg-white/5 border border-white/10 px-2 py-0.5 text-stone-400">
                            {item.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6">
                      Do you need tiling in bathrooms and/or kitchen zones?
                    </h3>
                    <div className="grid grid-cols-1 gap-3.5">
                      {[
                        { label: 'Yes, large-format porcelain tiles', badge: '+$20 / m²' },
                        { label: 'No, standard finish / not required', badge: 'Base rate' }
                      ].map((tile) => (
                        <button
                          key={tile.label}
                          type="button"
                          onClick={() => {
                            setTilesNeeded(tile.label);
                            nextStep();
                          }}
                          className={`p-5 rounded-2xl border text-left flex items-center justify-between font-bold text-sm transition ${
                            tilesNeeded === tile.label
                              ? 'border-amber-400 bg-amber-400/15 text-white'
                              : 'border-white/10 bg-black/40 text-stone-200 hover:border-white/25'
                          }`}
                        >
                          <span>{tile.label}</span>
                          <span className="text-[11px] font-mono rounded-lg bg-white/5 border border-white/10 px-2 py-0.5 text-stone-400">
                            {tile.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 6 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6">
                      Which primary flooring material do you prefer?
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {[
                        { label: 'Seamless laminate', badge: 'Base rate' },
                        { label: 'Luxury vinyl plank (LVP)', badge: '+$10 / m²' },
                        { label: 'Engineered hardwood', badge: '+$20 / m²' },
                        { label: 'Porcelain / Ceramic tile zone', badge: '+$20 / m²' }
                      ].map((floor) => (
                        <button
                          key={floor.label}
                          type="button"
                          onClick={() => {
                            setFlooring(floor.label);
                            nextStep();
                          }}
                          className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-2 font-bold text-sm transition ${
                            flooring === floor.label
                              ? 'border-amber-400 bg-amber-400/15 text-white'
                              : 'border-white/10 bg-black/40 text-stone-200 hover:border-white/25'
                          }`}
                        >
                          <span>{floor.label}</span>
                          <span className="self-start text-[11px] font-mono rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-stone-400">
                            {floor.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 7 && (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h3 className="text-xl font-bold text-amber-400 mb-2">
                        Your estimate is ready!
                      </h3>
                      <p className="text-stone-400 text-xs sm:text-sm mb-5 leading-relaxed">
                        Enter a phone number or Telegram handle to simulate sending your itemized estimate to the contractor&apos;s Telegram lead channel and lock in a 5% discount.
                      </p>
                      <input
                        type="text"
                        required
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="+1 (555) 234-5678 or @username"
                        className="w-full bg-black/50 border border-white/15 rounded-2xl px-5 py-4 text-white placeholder-stone-600 focus:outline-none focus:border-amber-400 font-bold text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-base font-black py-4 rounded-2xl transition shadow-xl shadow-amber-500/15"
                    >
                      <Send size={17} />
                      <span>Generate Estimate &amp; Dispatch Lead</span>
                    </button>
                  </form>
                )}

                {step < 7 && (
                  <div className="flex justify-between items-center mt-8 pt-5 border-t border-white/10">
                    <button
                      type="button"
                      onClick={prevStep}
                      disabled={step === 1}
                      className={`text-xs font-bold flex items-center gap-1.5 transition ${
                        step === 1
                          ? 'text-stone-600 cursor-not-allowed'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      <ArrowLeft size={14} />
                      <span>Back</span>
                    </button>
                    {step === 1 && (
                      <button
                        type="button"
                        onClick={nextStep}
                        disabled={!area || currentArea <= 0}
                        className={`flex items-center gap-1.5 px-6 py-2.5 rounded-xl font-bold text-xs transition ${
                          !area || currentArea <= 0
                            ? 'bg-white/5 text-stone-600 cursor-not-allowed'
                            : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        }`}
                      >
                        <span>Next Step</span>
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Final Result Screen */}
            {isSubmitted && !isCalculating && (
              <div className="text-center py-4 space-y-5">
                <div className="w-14 h-14 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={28} />
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-white">Estimate Complete!</h3>
                  <p className="text-xs text-stone-400 uppercase tracking-widest font-bold">
                    Calculated for <span className="text-white">{currentArea} m²</span> floor area
                  </p>
                </div>

                <div className="bg-black/45 border border-white/10 rounded-2xl p-5 max-w-md mx-auto space-y-1">
                  <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                    Estimated Turnkey Labor Budget:
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-amber-400">
                    ${rangeMin.toLocaleString()} – ${rangeMax.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-stone-500 pt-1">
                    *Includes full finishing labor at ${pricePerMeter}/m² (±5% variance). Rough &amp; finish materials quoted separately.
                  </p>
                </div>

                <p className="text-stone-400 max-w-md mx-auto text-xs sm:text-sm leading-relaxed">
                  Structured lead payload has been formatted and dispatched to the estimator&apos;s Telegram group (previewed on the right).
                </p>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  <RotateCcw size={14} />
                  <span>Recalculate Another Property</span>
                </button>
              </div>
            )}
          </section>

          {/* RIGHT: Live Pricing Engine & Telegram Payload Preview (5 cols) */}
          <aside className="lg:col-span-5 space-y-5">
            {/* Live Tariff Breakdown */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 flex items-center gap-2">
                  <Layers size={15} className="text-amber-400" />
                  Live Pricing Formula
                </h3>
                <span className="font-mono text-xs font-bold text-amber-400">
                  ${pricePerMeter} / m²
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-stone-300">
                  <span>Base finishing tariff</span>
                  <span className="font-mono">$120 / m²</span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Demolition surcharge</span>
                  <span className="font-mono text-emerald-400">
                    {condition === 'Demolition & prep required' ? '+$10 / m²' : '$0'}
                  </span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Large-format tiling</span>
                  <span className="font-mono text-emerald-400">
                    {tilesNeeded === 'Yes, large-format porcelain tiles' ? '+$20 / m²' : '$0'}
                  </span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Flooring complexity</span>
                  <span className="font-mono text-emerald-400">
                    {flooring === 'Engineered hardwood' ||
                    flooring === 'Porcelain / Ceramic tile zone'
                      ? '+$20 / m²'
                      : flooring === 'Luxury vinyl plank (LVP)'
                      ? '+$10 / m²'
                      : '$0'}
                  </span>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between font-bold text-sm text-white">
                  <span>Current Subtotal ({currentArea} m²)</span>
                  <span className="text-amber-400 font-mono">
                    ${totalEstimate.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Telegram Webhook Payload */}
            <div className="rounded-3xl border border-white/10 bg-[#12131c]/90 backdrop-blur-xl p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={15} className="text-indigo-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300">
                    Telegram Lead Payload
                  </h3>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    isSubmitted
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-white/5 text-stone-400 border border-white/10'
                  }`}
                >
                  {isSubmitted ? 'Dispatched' : 'Live Draft'}
                </span>
              </div>

              <div className="rounded-2xl bg-black/50 border border-white/10 p-4 font-mono text-[11px] leading-relaxed text-stone-300 space-y-1.5">
                <p className="text-amber-400 font-bold">🔥 NEW RENOVATION ESTIMATE LEAD</p>
                <p>📐 Area: {currentArea || 0} m²</p>
                <p>🏢 Property: {housingType || 'Not selected'}</p>
                <p>⏱ Timeline: {timeline || 'Not selected'}</p>
                <p>🧱 Condition: {condition || 'Not selected'}</p>
                <p>💠 Tiling: {tilesNeeded || 'Not selected'}</p>
                <p>🪵 Flooring: {flooring || 'Not selected'}</p>
                <p className="text-emerald-400 font-bold">
                  💰 Est. Budget: ${rangeMin.toLocaleString()} – ${rangeMax.toLocaleString()}
                </p>
                <p className="text-indigo-300">
                  📞 Contact: {contact || 'Awaiting step 7...'}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-stone-500">
                <FileSpreadsheet size={13} />
                <span>Synced via Google Apps Script POST Webhook (sandbox mode)</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}