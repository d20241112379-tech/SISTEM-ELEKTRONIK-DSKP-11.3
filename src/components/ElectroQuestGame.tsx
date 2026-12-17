import { useState } from "react";
import {
  Trophy,
  Award,
  Zap,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  RotateCcw,
  Home,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import {
  ELECTRO_QUEST_LEVELS,
  QUIZ_QUESTIONS,
} from "../data/electronicsData";
import { ElectronicSymbolSvg } from "./ElectronicSymbolSvg";
import { ScoreExportCsv } from "./ScoreExportCsv";
import { audioSynth } from "../lib/audioSynth";

type GamePhase = "TITLE_MENU" | "PLAYING" | "LEVEL_CLEAR" | "FINAL_SUMMARY";

interface ElectroQuestGameProps {
  onBackToMenu: () => void;
  onGoToSlides: () => void;
}

interface AnswerRecord {
  questionId: string;
  levelNumber: number;
  isCorrect: boolean;
  pointsAwarded: number;
}

export function ElectroQuestGame({
  onBackToMenu,
  onGoToSlides,
}: ElectroQuestGameProps) {
  const [phase, setPhase] = useState<GamePhase>("TITLE_MENU");
  const [playerName, setPlayerName] = useState("");
  const [playerClass, setPlayerClass] = useState("5 Inovatif");
  const [nameError, setNameError] = useState<string | null>(null);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [attemptKey, setAttemptKey] = useState(() => String(Date.now()));
  const [muted, setMuted] = useState(audioSynth.isMuted());

  const currentQuestion = QUIZ_QUESTIONS[questionIdx];
  const totalQuestions = QUIZ_QUESTIONS.length;
  const maxPossiblePoints = QUIZ_QUESTIONS.reduce((acc, q) => acc + q.points, 0);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioSynth.setMuted(next);
    if (!next) audioSynth.playClick();
  };

  const startGame = () => {
    if (playerName.trim().length < 2) {
      setNameError("Sila isi nama murid (sekurang-kurangnya 2 aksara) sebelum memulakan kuiz.");
      return;
    }
    setNameError(null);
    audioSynth.playLevelUp();
    setPhase("PLAYING");
    setQuestionIdx(0);
    setSelectedOption(null);
    setHasSubmitted(false);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setRecords([]);
    setAttemptKey(String(Date.now()));
  };

  const handleSelectOption = (idx: number) => {
    if (hasSubmitted) return;
    audioSynth.playClick();
    setSelectedOption(idx);
    setHasSubmitted(true);

    const isCorrect = idx === currentQuestion.correctIndex;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const pointsAwarded = isCorrect ? currentQuestion.points : 0;

    if (isCorrect) {
      audioSynth.playCorrect();
      setScore((s) => s + pointsAwarded);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      audioSynth.playWrong();
      setStreak(0);
    }

    setRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        levelNumber: currentQuestion.levelNumber,
        isCorrect,
        pointsAwarded,
      },
    ]);
  };

  const handleNextQuestion = () => {
    audioSynth.playClick();
    const nextIdx = questionIdx + 1;
    if (nextIdx >= totalQuestions) {
      audioSynth.playLevelUp();
      setPhase("FINAL_SUMMARY");
      return;
    }

    const currentLevel = currentQuestion.levelNumber;
    const nextLevel = QUIZ_QUESTIONS[nextIdx].levelNumber;

    if (nextLevel > currentLevel) {
      audioSynth.playLevelUp();
      setPhase("LEVEL_CLEAR");
    } else {
      setQuestionIdx(nextIdx);
      setSelectedOption(null);
      setHasSubmitted(false);
    }
  };

  const continueToNextLevel = () => {
    audioSynth.playClick();
    setQuestionIdx((i) => i + 1);
    setSelectedOption(null);
    setHasSubmitted(false);
    setPhase("PLAYING");
  };

  const correctCount = records.filter((r) => r.isCorrect).length;
  const accuracyPercent = Math.round((correctCount / totalQuestions) * 100);

  // Compute badges earned
  const earnedBadges: { id: string; title: string; desc: string }[] = [];
  const levelCorrect = (lvl: number) =>
    records.filter((r) => r.levelNumber === lvl && r.isCorrect).length;

  if (levelCorrect(1) === 2 && levelCorrect(2) === 2) {
    earnedBadges.push({
      id: "detektif",
      title: "Detektif Litar",
      desc: "Skor penuh Level 1 & Level 2 (Suis & Perintang)",
    });
  }
  if (levelCorrect(3) === 2) {
    earnedBadges.push({
      id: "penjaga",
      title: "Penjaga Arus Sehala",
      desc: "Menguasai Misi Diod tanpa sebarang kesilapan",
    });
  }
  if (levelCorrect(4) === 2 && levelCorrect(5) === 2) {
    earnedBadges.push({
      id: "arkitek",
      title: "Arkitek Semikonduktor",
      desc: "Cemerlang dalam Transistor & Pemuat",
    });
  }
  if (levelCorrect(6) >= 1) {
    earnedBadges.push({
      id: "pembaz",
      title: "Penakluk Bos Pembaz",
      desc: "Berjaya menewaskan cabaran akhir Level 6",
    });
  }
  if (accuracyPercent >= 80) {
    earnedBadges.push({
      id: "master",
      title: "ELECTRO MASTER",
      desc: "Pencapaian tertinggi dengan ketepatan >= 80%",
    });
  }

  const titleEarned =
    accuracyPercent >= 80
      ? "ELECTRO MASTER"
      : accuracyPercent >= 60
      ? "JURUTEKNIK LITAR PRO"
      : "PERINTIS ELEKTRONIK";

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-8">
      {/* Compact Game Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 rounded-xl border border-slate-800 bg-[#101827] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            <Home className="w-4 h-4 text-cyan-400" />
            Menu Utama
          </button>
          <span className="text-slate-700" aria-hidden="true">|</span>
          <span className="font-display font-bold text-sm sm:text-base text-white tracking-wide">
            ELECTRO QUEST
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
          {phase !== "TITLE_MENU" && (
            <>
              <div className="hidden sm:block text-slate-300">
                Murid: <strong className="text-white">{playerName.trim()}</strong>
              </div>
              <div className="text-slate-300">
                Markah:{" "}
                <strong className="font-mono text-amber-400">
                  {score}/{maxPossiblePoints}
                </strong>
              </div>
              <div className="text-slate-300">
                Kombo: <strong className="font-mono text-cyan-400">{streak}x</strong>
              </div>
            </>
          )}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Aktifkan bunyi" : "Senyapkan bunyi"}
            className="p-2 rounded-lg border border-slate-700 bg-[#090D16] text-slate-300 hover:text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>
        </div>
      </div>

      {/* PHASE 1: TITLE SCREEN */}
      {phase === "TITLE_MENU" && (
        <div className="eq-slide-enter rounded-xl border border-slate-800 bg-[#101827] p-6 md:p-10 space-y-8">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-mono text-amber-400">
              BAHAGIAN 3 · CABARAN KUIZ 6 LEVEL · {totalQuestions} SOALAN · {maxPossiblePoints} MATA PENUH
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              ELECTRO QUEST: Misi Enam Komponen
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Setiap soalan bernilai <strong>10 mata</strong> (jumlah keseluruhan <strong>{maxPossiblePoints} mata</strong>). Isi nama anda di bawah dan lengkapkan keenam-enam level untuk merangkul gelaran tertinggi <strong>ELECTRO MASTER</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quiz-player-name"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Nama Murid (Wajib)
                </label>
                <input
                  id="quiz-player-name"
                  type="text"
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="Contoh: Nurul Aina binti Razak"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#101827] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label
                  htmlFor="quiz-player-class"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Kelas / Tingkatan
                </label>
                <input
                  id="quiz-player-class"
                  type="text"
                  value={playerClass}
                  onChange={(e) => setPlayerClass(e.target.value)}
                  placeholder="Contoh: 5 Inovatif"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#101827] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
            {nameError && (
              <p className="text-xs text-red-300">{nameError}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ELECTRO_QUEST_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className="rounded-lg border border-slate-800 bg-[#090D16] p-4 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center font-mono text-xs font-bold text-cyan-300 shrink-0 tabular-nums">
                  L{lvl.level}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">{lvl.name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{lvl.subtitle} · 20 mata</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={startGame}
              className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Zap className="w-5 h-5 fill-current" />
              Mula Bermain Sekarang
            </button>
            <button
              type="button"
              onClick={onGoToSlides}
              className="px-5 py-3.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              Ulang Kaji Slaid Pengajaran
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: ACTIVE GAMEPLAY */}
      {phase === "PLAYING" && currentQuestion && (
        <div key={currentQuestion.id} className="eq-slide-enter space-y-5">
          {/* Level & Progress Strip */}
          <div className="rounded-xl border border-slate-800 bg-[#101827] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-amber-400 font-semibold">
                LEVEL {currentQuestion.levelNumber} / 6 · {currentQuestion.levelName.toUpperCase()}
              </span>
              <span className="font-mono text-slate-300 tabular-nums">
                Soalan {questionIdx + 1} daripada {totalQuestions}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#090D16] overflow-hidden border border-slate-800">
              <div
                className="h-full bg-amber-500 transition-transform duration-200 origin-left"
                style={{
                  transform: `scaleX(${(questionIdx + (hasSubmitted ? 1 : 0)) / totalQuestions})`,
                }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-xl border border-slate-800 bg-[#101827] p-6 md:p-7 space-y-6">
            {currentQuestion.promptType === "symbol" && currentQuestion.symbolComponent && (
              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-4 flex flex-col items-center justify-center">
                <span className="text-[11px] font-mono text-slate-400 mb-2">
                  PERHATIKAN SIMBOL PIAWAI DI BAWAH
                </span>
                <ElectronicSymbolSvg
                  componentId={currentQuestion.symbolComponent}
                  className="w-60 h-28"
                  showLabels={false}
                />
              </div>
            )}

            {currentQuestion.promptType === "photo" && currentQuestion.photoUrl && (
              <div className="rounded-xl border border-slate-800 bg-[#090D16] overflow-hidden max-w-md mx-auto">
                <img
                  src={currentQuestion.photoUrl}
                  alt="Komponen elektronik bagi soalan kuiz"
                  referrerPolicy="no-referrer"
                  className="w-full h-48 object-cover"
                />
              </div>
            )}

            <h2 className="text-lg sm:text-xl font-semibold text-white leading-snug">
              {currentQuestion.question}
            </h2>

            {/* Answer Options (>=44px touch targets) */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;
                let styleClass =
                  "border-slate-700 bg-[#090D16] hover:border-cyan-500 text-slate-200";
                if (hasSubmitted) {
                  if (isCorrectOpt) {
                    styleClass =
                      "border-emerald-500 bg-emerald-950/40 text-emerald-100";
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass = "border-red-500 bg-red-950/40 text-red-100";
                  } else {
                    styleClass =
                      "border-slate-800 bg-[#090D16] text-slate-500 opacity-70";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasSubmitted}
                    onClick={() => handleSelectOption(idx)}
                    className={`min-h-[48px] w-full text-left px-4 py-3.5 rounded-xl border text-sm sm:text-base transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-bold text-cyan-400 mt-1 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{opt}</span>
                    </div>
                    {hasSubmitted && isCorrectOpt && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {hasSubmitted && isSelected && !isCorrectOpt && (
                      <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Immediate Pedagogical Feedback */}
            {hasSubmitted && (
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  selectedOption === currentQuestion.correctIndex
                    ? "border-emerald-500/40 bg-emerald-950/20"
                    : "border-red-500/40 bg-red-950/20"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      selectedOption === currentQuestion.correctIndex
                        ? "text-emerald-300"
                        : "text-red-300"
                    }`}
                  >
                    {selectedOption === currentQuestion.correctIndex
                      ? `Jawapan Betul! (+${records[records.length - 1]?.pointsAwarded ?? currentQuestion.points} mata)`
                      : "Kurang Tepat — Semak Penerangan"}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    {questionIdx + 1 >= totalQuestions
                      ? "Lihat Keputusan Akhir"
                      : "Soalan Seterusnya"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PHASE 3: LEVEL CLEAR TRANSITION */}
      {phase === "LEVEL_CLEAR" && (
        <div className="eq-slide-enter rounded-xl border border-cyan-500/40 bg-[#101827] p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8 text-cyan-400" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-mono text-cyan-400">
              TAHAP SELESAI · SKOR TERKUMPUL: {score}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Level {currentQuestion.levelNumber} ({currentQuestion.levelName}) Berjaya!
            </h2>
            <p className="text-sm text-slate-300 max-w-md mx-auto">
              Bersedia untuk cabaran seterusnya:{" "}
              <strong className="text-amber-300">
                Level {QUIZ_QUESTIONS[questionIdx + 1].levelNumber} —{" "}
                {QUIZ_QUESTIONS[questionIdx + 1].levelName}
              </strong>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={continueToNextLevel}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            Teruskan ke Level {QUIZ_QUESTIONS[questionIdx + 1].levelNumber}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* PHASE 4: FINAL SUMMARY + ELECTRO MASTER + CSV SCOREBOARD */}
      {phase === "FINAL_SUMMARY" && (
        <div className="eq-slide-enter space-y-6">
          <div className="rounded-xl border border-amber-500/40 bg-[#101827] p-6 md:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-800 pb-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
                  <Trophy className="w-8 h-8 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    KEPUTUSAN AKHIR · {playerName.trim().toUpperCase()} ({playerClass.trim() || "T5"})
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
                    Gelaran: {titleEarned}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">
                    {accuracyPercent >= 80
                      ? `Tahniah ${playerName.trim()}! Anda berjaya menguasai simbol piawai dan fungsi keenam-enam komponen elektronik Reka Cipta Tingkatan 5.`
                      : `Usaha yang baik, ${playerName.trim()}! Anda digalakkan meneroka semula Slaid Pengajaran dan mengulangi cabaran untuk merangkul gelaran ELECTRO MASTER.`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center rounded-xl border border-slate-800 bg-[#090D16] p-4 shrink-0 tabular-nums">
                <div>
                  <div className="text-xs text-slate-400">Ketepatan</div>
                  <div className="text-2xl font-mono font-bold text-cyan-400">
                    {accuracyPercent}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Betul</div>
                  <div className="text-2xl font-mono font-bold text-emerald-400">
                    {correctCount}/{totalQuestions}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Mata</div>
                  <div className="text-2xl font-mono font-bold text-amber-400">
                    {score}/{maxPossiblePoints}
                  </div>
                </div>
              </div>
            </div>

            {/* Achievement Badges */}
            <div className="space-y-3">
              <h3 className="text-sm font-mono text-slate-300">
                LENCANA PENCAPAIAN ({earnedBadges.length} DIPEROLEHI)
              </h3>
              {earnedBadges.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {earnedBadges.map((badge) => (
                    <div
                      key={badge.id}
                      className="rounded-lg border border-slate-800 bg-[#090D16] p-3.5 flex items-start gap-3"
                    >
                      <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-white">{badge.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{badge.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  Jawab dengan lebih tepat pada setiap level untuk membuka lencana pencapaian.
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulang Permainan
              </button>
              <button
                type="button"
                onClick={onBackToMenu}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-700 bg-[#090D16] hover:bg-slate-800 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4 text-cyan-400" />
                Kembali ke Halaman Utama
              </button>
            </div>
          </div>

          {/* Free Local Scoreboard & CSV Export */}
          <ScoreExportCsv
            studentName={playerName.trim()}
            className={playerClass.trim() || "5 Inovatif"}
            score={score}
            maxScore={maxPossiblePoints}
            scorePercent={accuracyPercent}
            correctCount={correctCount}
            totalQuestions={totalQuestions}
            titleEarned={titleEarned}
            badges={earnedBadges.map((b) => b.title)}
            attemptKey={attemptKey}
          />
        </div>
      )}
    </section>
  );
}
