import { useEffect, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Box,
  Play,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from "lucide-react";
import {
  ELECTRONIC_COMPONENTS,
  TEACHING_SLIDES,
  type ComponentId,
} from "../data/electronicsData";
import { ElectronicSymbolSvg } from "./ElectronicSymbolSvg";
import { audioSynth } from "../lib/audioSynth";

interface TeachingSlidesProps {
  initialSlide?: number;
  onStartQuiz: () => void;
  onInspectIn3D: (componentId: ComponentId) => void;
  onBackToMenu: () => void;
}

interface RubricFeedback {
  understood: boolean;
  understoodProbability: number;
  focusCategory: string;
  rubricScore: number;
  maxRubricScore: number;
  normalizedPercent: number;
  rubricLabel: string;
  rubricIndex: number;
}

export function TeachingSlides({
  initialSlide = 1,
  onStartQuiz,
  onInspectIn3D,
  onBackToMenu,
}: TeachingSlidesProps) {
  const [slideIdx, setSlideIdx] = useState(
    Math.max(0, Math.min(TEACHING_SLIDES.length - 1, initialSlide - 1))
  );
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Slide 8 interactive rubric check powered by Gemini Decision 1
  const [explanationInput, setExplanationInput] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [rubricResult, setRubricResult] = useState<RubricFeedback | null>(null);

  useEffect(() => {
    setSlideIdx(Math.max(0, Math.min(TEACHING_SLIDES.length - 1, initialSlide - 1)));
  }, [initialSlide]);

  const currentSlide = TEACHING_SLIDES[slideIdx];
  const progressPercent = Math.round(((slideIdx + 1) / TEACHING_SLIDES.length) * 100);
  const componentInfo = currentSlide.componentId
    ? ELECTRONIC_COMPONENTS.find((c) => c.id === currentSlide.componentId)
    : undefined;

  const goPrev = () => {
    if (slideIdx > 0) {
      audioSynth.playClick();
      setSlideIdx((i) => i - 1);
    }
  };

  const goNext = () => {
    if (slideIdx < TEACHING_SLIDES.length - 1) {
      audioSynth.playClick();
      setSlideIdx((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT")) return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slideIdx]);

function evaluateExplanationLocally(text: string): RubricFeedback {
  const q = text.toLowerCase();

  const hasFlowControl = /(suis|sambung|putus|litar terbuka|litar tertutup|diod|satu arah|sehala|anod|katod|songsang|led)/.test(q);
  const hasLimitOrCharge = /(perintang|had|halang|rintangan|ohm|pemuat|kapasitor|simpan|cas|nyahcas|tenaga|stabil)/.test(q);
  const hasAmplifyOrOutput = /(transistor|penguat|ganda|suis automatik|tapak|pemungut|pengeluar|pembaz|buzzer|bunyi|penggera|amaran)/.test(q);
  const hasSymbolImportance = /(simbol|skematik|lukisan|kekutuban|piawai|baca|membaca|pasang|pemasangan|rosak|kerosakan|seragam)/.test(q);

  const matchedAxes = [
    hasFlowControl,
    hasLimitOrCharge,
    hasAmplifyOrOutput,
    hasSymbolImportance,
  ].filter(Boolean).length;

  let focusCategory = "Konsep Umum / Perlu Penjelasan Lanjut";
  if (hasSymbolImportance && matchedAxes === 1) {
    focusCategory = "Simbol Piawai & Lukisan Litar";
  } else if (hasFlowControl) {
    focusCategory = "Kawalan & Arah Arus (Suis / Diod)";
  } else if (hasLimitOrCharge) {
    focusCategory = "Had Arus & Penyimpanan Cas (Perintang / Pemuat)";
  } else if (hasAmplifyOrOutput) {
    focusCategory = "Penguatan & Isyarat Output (Transistor / Pembaz)";
  } else if (hasSymbolImportance) {
    focusCategory = "Simbol Piawai & Lukisan Litar";
  }

  const wordCount = q.trim().split(/\s+/).length;
  let rubricIndex = 0;
  if (matchedAxes >= 2 || (matchedAxes >= 1 && wordCount >= 10)) {
    rubricIndex = 3;
  } else if (matchedAxes === 1 && wordCount >= 5) {
    rubricIndex = 2;
  } else if (matchedAxes === 1 || /(arus|elektrik|litar|komponen|voltan)/.test(q)) {
    rubricIndex = 1;
  }

  const criteria = [
    "Asas: Jawapan masih umum — cuba nyatakan nama komponen (cth. suis, perintang, diod, transistor, pemuat, pembaz) dan fungsinya atau kepentingan simbol piawai.",
    "Sederhana: Jawapan menyentuh konsep asas litar, namun penjelasan fungsi komponen atau simbol masih boleh diperincikan.",
    "Baik: Jawapan menerangkan fungsi komponen atau kepentingan simbol piawai elektronik dengan tepat mengikut SK 11.3.",
    "Cemerlang (Electro Master): Jawapan padat, tepat dan menghubungkan fungsi komponen, kekutuban atau simbol piawai dalam litar elektronik.",
  ];

  const understood = rubricIndex >= 2;
  const understoodProbability = rubricIndex === 3 ? 95 : rubricIndex === 2 ? 82 : rubricIndex === 1 ? 52 : 25;
  const rubricScore = rubricIndex;
  const maxRubricScore = 3;
  const normalizedPercent = Math.round((rubricScore / maxRubricScore) * 100);

  return {
    understood,
    understoodProbability,
    focusCategory,
    rubricScore,
    maxRubricScore,
    normalizedPercent,
    rubricLabel: criteria[rubricIndex],
    rubricIndex,
  };
}

  const handleEvaluateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = explanationInput.trim();
    if (trimmed.length < 5) {
      setEvalError("Sila tulis jawapan ringkas sekurang-kurangnya 5 aksara untuk disemak.");
      return;
    }
    setIsEvaluating(true);
    setEvalError(null);
    const data = evaluateExplanationLocally(trimmed);
    setRubricResult(data);
    if (data.understood) {
      audioSynth.playCorrect();
    } else {
      audioSynth.playClick();
    }
    setIsEvaluating(false);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
      {/* Slide Deck Header + Progress */}
      <div className="rounded-xl border border-slate-800 bg-[#101827] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-cyan-400 font-medium">
              Buku Teks Reka Cipta Tingkatan 5 · SK 11.3 · SP 11.3.1
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              SLAID PENGAJARAN: SISTEM ELEKTRONIK
            </h1>
          </div>

          <div className="flex items-center gap-3 text-sm tabular-nums">
            <span className="font-mono text-slate-300">
              Slaid {currentSlide.slideNumber} / {TEACHING_SLIDES.length}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-cyan-400">{progressPercent}% Selesai</span>
          </div>
        </div>

        {/* Learning progress bar */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-[#090D16] overflow-hidden border border-slate-800">
            <div
              className="h-full bg-cyan-500 transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {TEACHING_SLIDES.map((s, idx) => (
              <button
                key={s.slideNumber}
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  setSlideIdx(idx);
                }}
                className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors truncate cursor-pointer ${
                  idx === slideIdx
                    ? "bg-cyan-600 text-white"
                    : idx < slideIdx
                    ? "bg-slate-800 text-cyan-300 hover:bg-slate-700"
                    : "bg-[#090D16] text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
                title={`Slaid ${s.slideNumber}: ${s.title}`}
              >
                {s.slideNumber}. {s.title.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <article
        key={currentSlide.slideNumber}
        className="eq-slide-enter rounded-xl border border-slate-800 bg-[#101827] p-6 md:p-8"
      >
        <div className="text-xs font-mono text-amber-400 mb-1.5">
          {currentSlide.kicker}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 text-balance">
          Slaid {currentSlide.slideNumber}: {currentSlide.title}
        </h2>

        {/* SLIDE 1: INTRO */}
        {currentSlide.type === "intro" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-2.5">
                <div className="text-xs font-mono text-cyan-400">01 · MAKSUD SISTEM ELEKTRONIK</div>
                <h3 className="text-lg font-semibold text-white">Apa itu Sistem Elektronik?</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Gabungan komponen elektronik yang disambungkan dalam satu litar untuk mengawal pengaliran arus elektrik bagi menghasilkan fungsi tertentu seperti cahaya, bunyi atau tindakan automatik.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-2.5">
                <div className="text-xs font-mono text-amber-400">02 · KOMPONEN UTAMA</div>
                <h3 className="text-lg font-semibold text-white">Enam Komponen Teras</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Pelajari enam komponen penting mengikut sukatan Reka Cipta Tingkatan 5: <strong>Suis, Perintang, Diod, Transistor, Pemuat</strong> dan <strong>Pembaz</strong>.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-2.5">
                <div className="text-xs font-mono text-emerald-400">03 · KEPENTINGAN SIMBOL</div>
                <h3 className="text-lg font-semibold text-white">Mengapa Simbol Piawai Penting?</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Simbol piawai membolehkan lukisan litar skematik dibaca secara seragam, memudahkan pemasangan komponen dengan kekutuban tepat, dan mempercepat kerja mengesan kerosakan.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5">
              <div className="text-xs font-mono text-slate-400 mb-4">
                GAMBARAN KESELURUHAN 6 KOMPONEN (SP 11.3.1)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {ELECTRONIC_COMPONENTS.map((comp, idx) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => {
                      audioSynth.playClick();
                      setSlideIdx(idx + 1);
                    }}
                    className="rounded-lg border border-slate-800 bg-[#101827] hover:border-cyan-500/60 p-3 text-left transition-colors cursor-pointer"
                  >
                    <ElectronicSymbolSvg
                      componentId={comp.id}
                      className="w-full h-16 mb-2"
                      showLabels={false}
                    />
                    <div className="text-xs font-semibold text-white truncate">
                      {comp.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{comp.category}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SLIDES 2-7: COMPONENT SLIDES */}
        {currentSlide.type === "component" && componentInfo && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left visual column: Real photo + Standard Symbol */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="rounded-xl border border-slate-800 bg-[#090D16] overflow-hidden">
                <div className="px-4 py-2 border-b border-slate-800 text-xs font-mono text-slate-400">
                  GAMBAR SEBENAR KOMPONEN
                </div>
                <div className="aspect-[4/3] bg-[#070B12] relative flex items-center justify-center">
                  {!brokenImages[componentInfo.id] ? (
                    <img
                      src={componentInfo.imageUrl}
                      alt={`Gambar sebenar komponen ${componentInfo.name}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [componentInfo.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-6 text-center space-y-2">
                      <ElectronicSymbolSvg componentId={componentInfo.id} className="w-40 h-24 mx-auto" />
                      <p className="text-xs text-slate-400">{componentInfo.name}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-4">
                <div className="text-xs font-mono text-slate-400 mb-2">
                  SIMBOL PIAWAI ELEKTRONIK
                </div>
                <div className="flex items-center justify-center py-1">
                  <ElectronicSymbolSvg componentId={componentInfo.id} className="w-full max-w-[260px] h-28" />
                </div>
              </div>
            </div>

            {/* Right explanation column: Concise textbook knowledge */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5 rounded-xl border border-slate-800 bg-[#090D16] p-5 sm:p-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 border-b border-slate-800 pb-3">
                  <span>Nama: <strong className="text-white">{componentInfo.name}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Kategori: <strong className="text-cyan-300">{componentInfo.category}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Kekutuban: <strong className="text-amber-300">{componentInfo.polarity}</strong></span>
                </div>

                <div>
                  <h3 className="text-sm font-mono text-cyan-400 mb-1.5">
                    MAKSUD & FUNGSI ASAS
                  </h3>
                  <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                    {componentInfo.textbookFunction}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-mono text-amber-400 mb-2">
                    FAKTA PENTING BUKU TEKS
                  </h3>
                  <ul className="space-y-2.5">
                    {componentInfo.keyFacts.map((fact, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                        <span className="font-mono text-xs text-cyan-400 mt-1 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#101827] p-4">
                  <div className="text-xs font-mono text-emerald-400 mb-1">
                    CONTOH APLIKASI DALAM LITAR
                  </div>
                  <p className="text-sm text-slate-200">{componentInfo.circuitApplication}</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                <span className="text-xs text-slate-400">
                  Ingin putar dan lihat binaan 3D komponen ini?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.playClick();
                    onInspectIn3D(componentInfo.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5" />
                  Buka dalam Makmal 3D
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 8: SUMMARY + RUBRIC CHECK + START QUIZ */}
        {currentSlide.type === "summary" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ELECTRONIC_COMPONENTS.map((comp) => (
                <div
                  key={comp.id}
                  className="rounded-xl border border-slate-800 bg-[#090D16] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{comp.name}</h3>
                    <span className="text-xs font-mono text-cyan-400">{comp.unitOrCode}</span>
                  </div>
                  <div className="rounded-lg bg-[#101827] border border-slate-800/80 p-2 flex items-center justify-center">
                    <ElectronicSymbolSvg
                      componentId={comp.id}
                      className="w-40 h-20"
                      showLabels={false}
                    />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{comp.shortDesc}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <BookOpen className="w-4 h-4" />
                <span>KEPENTINGAN MENGENAL PASTI SIMBOL ELEKTRONIK</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Penguasaan simbol piawai elektronik membolehkan murid membaca litar skematik dengan tepat, mengelakkan kesilapan sambungan kekutuban komponen (seperti diod, pemuat dan transistor), serta membina projek Reka Cipta yang berfungsi dengan selamat.
              </p>
            </div>

            {/* Interactive Calibrated Concept Check via Gemini Decision 1 */}
            <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>SEMAK KEFAHAMAN PANTAS (RUBRIK SK 11.3)</span>
                  </div>
                  <p className="text-sm text-slate-300 mt-0.5">
                    Uji kefahaman anda sebelum kuiz: Terangkan dengan ringkas mengapa simbol elektronik penting atau fungsi satu komponen yang anda pelajari.
                  </p>
                </div>
              </div>

              <form onSubmit={handleEvaluateSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={explanationInput}
                  onChange={(e) => setExplanationInput(e.target.value)}
                  placeholder="Contoh: Diod membenarkan arus mengalir satu arah sahaja dan simbolnya menunjukkan anod dan katod..."
                  className="flex-1 h-11 px-4 rounded-lg bg-[#101827] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  disabled={isEvaluating || explanationInput.trim().length < 5}
                  className="h-11 px-5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isEvaluating ? "Menilai..." : "Semak Jawapan"}
                </button>
              </form>

              {evalError && (
                <p className="text-xs text-red-300">{evalError}</p>
              )}

              {rubricResult && (
                <div className="rounded-lg border border-cyan-500/35 bg-[#101827] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
                      <CheckCircle2 className="w-4 h-4" />
                      {rubricResult.understood
                        ? `Konsep Difahami (${rubricResult.understoodProbability}%)`
                        : `Perlu Penjelasan Lanjut (${rubricResult.understoodProbability}%)`}
                    </span>
                    <span className="font-mono text-amber-300 tabular-nums">
                      Skor Rubrik: {rubricResult.rubricScore} / {rubricResult.maxRubricScore} ({rubricResult.normalizedPercent}%)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Fokus Dikesan: <span className="text-slate-200">{rubricResult.focusCategory}</span>
                  </p>
                  <p className="text-sm text-slate-200">{rubricResult.rubricLabel}</p>
                </div>
              )}
            </div>

            {/* Primary CTA to launch ELECTRO QUEST */}
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Sedia untuk Menguji Pengetahuan Anda?
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Selesaikan kesemua 6 level permainan kuiz dan raih gelaran berprestij <strong>ELECTRO MASTER</strong>!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioSynth.playLevelUp();
                  onStartQuiz();
                }}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                MULAKAN CABARAN ELECTRO QUEST
              </button>
            </div>
          </div>
        )}
      </article>

      {/* Slide Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMenu}
          className="px-4 py-2.5 rounded-lg border border-slate-800 bg-[#101827] hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-300 transition-colors cursor-pointer"
        >
          Kembali ke Menu Utama
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={slideIdx === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-700 bg-[#101827] hover:bg-slate-800 disabled:opacity-40 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            SEBELUMNYA
          </button>

          {slideIdx < TEACHING_SLIDES.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              SETERUSNYA
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                audioSynth.playLevelUp();
                onStartQuiz();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-sm font-bold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              MULAKAN CABARAN ELECTRO QUEST
              <Play className="w-4 h-4 fill-current" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
