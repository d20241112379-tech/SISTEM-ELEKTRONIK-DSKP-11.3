import { useState } from "react";
import { ArrowRight, Box, BookOpen, Gamepad2 } from "lucide-react";
import {
  ELECTRONIC_COMPONENTS,
  type ComponentId,
} from "./data/electronicsData";
import { CircuitLab3D } from "./components/CircuitLab3D";
import { TeachingSlides } from "./components/TeachingSlides";
import { ElectroQuestGame } from "./components/ElectroQuestGame";
import { ComponentSearchBar } from "./components/ComponentSearchBar";
import { ElectronicSymbolSvg } from "./components/ElectronicSymbolSvg";
import { audioSynth } from "./lib/audioSynth";

type PlatformView = "home" | "lab3d" | "slides" | "quiz";

export default function App() {
  const [view, setView] = useState<PlatformView>("home");
  const [labFocusId, setLabFocusId] = useState<ComponentId | null>(null);
  const [slideStartNumber, setSlideStartNumber] = useState<number>(1);

  const openLab3D = (focusId: ComponentId | null = null) => {
    audioSynth.playClick();
    setLabFocusId(focusId);
    setView("lab3d");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSlides = (slideNumber = 1) => {
    audioSynth.playClick();
    setSlideStartNumber(slideNumber);
    setView("slides");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openQuiz = () => {
    audioSynth.playClick();
    setView("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    audioSynth.playClick();
    setView("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Full-bleed 3D Laboratory mode (own minimal top bar + bottom dock)
  if (view === "lab3d") {
    return (
      <CircuitLab3D
        initialFocusId={labFocusId}
        onBackToMenu={goHome}
        onContinueToSlides={() => openSlides(1)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#090D16] text-slate-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#090D16]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <button
            type="button"
            onClick={goHome}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            ELECTRO QUEST
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={goHome}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === "home" ? "text-cyan-400 underline underline-offset-8" : ""
              }`}
            >
              Menu Utama
            </button>
            <button
              type="button"
              onClick={() => openLab3D(null)}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Teroka Litar 3D
            </button>
            <button
              type="button"
              onClick={() => openSlides(1)}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === "slides" ? "text-cyan-400 underline underline-offset-8" : ""
              }`}
            >
              Slaid Pengajaran
            </button>
            <button
              type="button"
              onClick={openQuiz}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === "quiz" ? "text-amber-400 underline underline-offset-8" : ""
              }`}
            >
              Cabaran Kuiz
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => (view === "slides" ? openQuiz() : openLab3D(null))}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {view === "slides" ? "Mula Kuiz" : "Teroka Litar 3D"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {view === "home" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-10">
            {/* Hero 2-Column Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <div className="text-xs sm:text-sm text-cyan-400 font-medium">
                  Reka Cipta Tingkatan 5 · Standard Kandungan 11.3 · SP 11.3.1
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold text-white leading-[1.12] text-balance">
                  Platform Pembelajaran Digital Sistem Elektronik
                </h1>
                <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                  Terokai model litar elektronik dalam persekitaran 3D interaktif, pelajari 8 slaid pengajaran berpandukan buku teks, dan takluk enam level permainan kuiz <strong className="text-white">ELECTRO QUEST</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openLab3D(null)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-sm sm:text-base font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Box className="w-5 h-5" />
                    Mulakan Teroka Litar 3D
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openSlides(1)}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-slate-700 bg-[#101827] hover:bg-slate-800 text-sm font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-amber-400" />
                    Slaid Pengajaran
                  </button>
                </div>
              </div>

              {/* Right: Interactive 6-Component Gallery */}
              <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#101827] p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>6 Komponen Elektronik Utama</span>
                  <span>Klik komponen untuk meneroka dalam 3D</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ELECTRONIC_COMPONENTS.map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => openLab3D(comp.id)}
                      className="group rounded-lg border border-slate-800 bg-[#090D16] hover:border-cyan-500/60 overflow-hidden text-left transition-colors cursor-pointer"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#070B12]">
                        <img
                          src={comp.imageUrl}
                          alt={comp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                      <div className="p-2.5 flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {comp.name}
                        </span>
                        <ElectronicSymbolSvg
                          componentId={comp.id}
                          className="w-10 h-6 shrink-0"
                          showLabels={false}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 3-Stage Integrated Learning Flow */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    Aliran Pembelajaran Bersepadu
                  </h2>
                  <p className="text-sm text-slate-400">
                    Ikuti ketiga-tiga bahagian secara berurutan atau pilih modul secara terus.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Part 1 */}
                <div className="rounded-xl border border-slate-800 bg-[#101827] p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-cyan-400">BAHAGIAN 01</span>
                      <Box className="w-5 h-5 text-cyan-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Teroka Litar 3D</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Teroka papan litar elektronik futuristik dengan 6 model komponen 3D yang boleh diputar, dizum dan ditekan untuk melihat maklumat serta simbolnya.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLab3D(null)}
                    className="w-full py-2.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Masuk Makmal 3D
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Part 2 */}
                <div className="rounded-xl border border-slate-800 bg-[#101827] p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-amber-400">BAHAGIAN 02</span>
                      <BookOpen className="w-5 h-5 text-amber-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Slaid Pengajaran</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      8 slaid pengajaran berpandukan Buku Teks Reka Cipta Tingkatan 5 lengkap dengan gambar sebenar, simbol piawai tepat dan semakan kefahaman.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSlides(1)}
                    className="w-full py-2.5 px-4 rounded-lg border border-slate-700 bg-[#090D16] hover:bg-slate-800 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Buka 8 Slaid Pengajaran
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Part 3 */}
                <div className="rounded-xl border border-slate-800 bg-[#101827] p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-emerald-400">BAHAGIAN 03</span>
                      <Gamepad2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Kuiz Electro Quest</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Permainan kuiz 6 level (12 soalan), lencana pencapaian, gelaran ELECTRO MASTER serta rekod skor kelas dan eksport CSV.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openQuiz}
                    className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-sm font-bold text-slate-950 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Mulakan Cabaran Kuiz
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Smart Component Semantic Search (gemini-embedding-2) */}
            <ComponentSearchBar
              onSelectFor3D={(id) => openLab3D(id)}
              onSelectForSlide={(num) => openSlides(num)}
            />
          </div>
        )}

        {view === "slides" && (
          <TeachingSlides
            initialSlide={slideStartNumber}
            onStartQuiz={openQuiz}
            onInspectIn3D={(id) => openLab3D(id)}
            onBackToMenu={goHome}
          />
        )}

        {view === "quiz" && (
          <ElectroQuestGame
            onBackToMenu={goHome}
            onGoToSlides={() => openSlides(1)}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-5 px-4 sm:px-6 text-center text-xs text-slate-500">
        Platform Pembelajaran Digital Reka Cipta Tingkatan 5 · Standard Kandungan 11.3 Sistem Elektronik (SP 11.3.1)
      </footer>
    </div>
  );
}
