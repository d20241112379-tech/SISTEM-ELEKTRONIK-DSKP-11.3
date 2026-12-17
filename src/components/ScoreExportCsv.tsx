import { useEffect, useState } from "react";
import { Download, Trash2, CheckCircle2, FileSpreadsheet } from "lucide-react";

export interface SavedScoreEntry {
  id: string;
  timestamp: string;
  studentName: string;
  className: string;
  score: number;
  maxScore: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  titleEarned: string;
  badges: string[];
}

interface ScoreExportCsvProps {
  studentName: string;
  className: string;
  score: number;
  maxScore: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  titleEarned: string;
  badges: string[];
  attemptKey: string;
}

const STORAGE_KEY = "electro_quest_records_v1";

function loadRecords(): SavedScoreEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ScoreExportCsv({
  studentName,
  className,
  score,
  maxScore,
  scorePercent,
  correctCount,
  totalQuestions,
  titleEarned,
  badges,
  attemptKey,
}: ScoreExportCsvProps) {
  const [records, setRecords] = useState<SavedScoreEntry[]>(() => loadRecords());
  const [justSaved, setJustSaved] = useState(false);

  // Automatically record the completed attempt once per attemptKey
  useEffect(() => {
    const existing = loadRecords();
    if (existing.some((r) => r.id === attemptKey)) {
      setRecords(existing);
      setJustSaved(true);
      return;
    }

    const entry: SavedScoreEntry = {
      id: attemptKey,
      timestamp: new Date().toLocaleString("ms-MY"),
      studentName: studentName.trim() || "Murid",
      className: className.trim() || "-",
      score,
      maxScore,
      scorePercent,
      correctCount,
      totalQuestions,
      titleEarned,
      badges,
    };

    const next = [entry, ...existing].slice(0, 100);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setRecords(next);
    setJustSaved(true);
  }, [attemptKey]);

  const handleDownloadCsv = () => {
    const headers = [
      "Tarikh & Masa",
      "Nama Murid",
      "Kelas",
      "Markah",
      "Markah Penuh",
      "Ketepatan (%)",
      "Jawapan Betul",
      "Gelaran",
      "Lencana Pencapaian",
    ];

    const rows = records.map((r) =>
      [
        r.timestamp,
        r.studentName,
        r.className,
        r.score,
        r.maxScore,
        `${r.scorePercent}%`,
        `${r.correctCount}/${r.totalQuestions}`,
        r.titleEarned,
        r.badges.length > 0 ? r.badges.join("; ") : "-",
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Rekod_Skor_Electro_Quest_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearRecords = () => {
    localStorage.removeItem(STORAGE_KEY);
    setRecords([]);
    setJustSaved(false);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#101827] p-5 md:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium mb-1">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Rekod Skor Kelas · Eksport CSV Percuma</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            Papan Rekod Skor Murid
          </h3>
          <p className="text-sm text-slate-400 mt-0.5">
            Skor murid disimpan terus pada peranti ini dan boleh dimuat turun sebagai fail CSV untuk dibuka dalam Google Sheets atau Excel tanpa akaun awan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={records.length === 0}
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Muat Turun Rekod (.CSV)
          </button>
          {records.length > 0 && (
            <button
              type="button"
              onClick={handleClearRecords}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Kosongkan
            </button>
          )}
        </div>
      </div>

      {justSaved && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Skor <strong>{studentName}</strong> ({score}/{maxScore} mata · {titleEarned}) telah direkodkan.
          </span>
        </div>
      )}

      {records.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#090D16]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/70 text-slate-300">
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Tarikh & Masa</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Nama Murid</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Kelas</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Markah</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Ketepatan</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Gelaran</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec.id} className="border-b border-slate-800/60 text-slate-300">
                  <td className="px-3 py-2.5 tabular-nums whitespace-nowrap text-slate-400">
                    {rec.timestamp}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-white whitespace-nowrap">
                    {rec.studentName}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{rec.className}</td>
                  <td className="px-3 py-2.5 font-mono text-amber-300 tabular-nums whitespace-nowrap">
                    {rec.score}/{rec.maxScore}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-cyan-300 tabular-nums whitespace-nowrap">
                    {rec.scorePercent}% ({rec.correctCount}/{rec.totalQuestions})
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-emerald-300 whitespace-nowrap">
                    {rec.titleEarned}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-800 bg-[#090D16] p-4 text-xs text-slate-400">
          Tiada rekod disimpan pada peranti ini buat masa ini.
        </div>
      )}
    </div>
  );
}
