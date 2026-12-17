import { useState, type FormEvent } from "react";
import { Search, ArrowRight, Box, BookOpen } from "lucide-react";
import {
  ELECTRONIC_COMPONENTS,
  TEACHING_SLIDES,
  type ComponentId,
} from "../data/electronicsData";

interface SearchResultItem {
  id: ComponentId;
  name: string;
  englishName: string;
  slideNumber: number;
  summary: string;
  similarity: number;
}

interface ComponentSearchBarProps {
  onSelectFor3D: (id: ComponentId) => void;
  onSelectForSlide: (slideNumber: number) => void;
}

const EXAMPLE_QUERIES = [
  "simpan cas elektrik sementara",
  "aliran arus satu arah sahaja",
  "suis automatik atau penguat",
  "hasilkan bunyi penggera",
];

const COMPONENT_KEYWORDS: Record<ComponentId, string[]> = {
  suis: [
    "suis", "switch", "sambung", "putus", "memutus", "menyambung", "litar terbuka",
    "litar tertutup", "hidup", "mati", "togel", "tekan", "gelongsor", "kawalan", "on", "off",
  ],
  perintang: [
    "perintang", "resistor", "had", "mengehadkan", "halang", "menghalang", "rintangan",
    "ohm", "kod warna", "voltan", "lindung", "melindungi", "led", "terbakar", "arus berlebihan",
  ],
  diod: [
    "diod", "diode", "led", "satu arah", "sehala", "arah", "anod", "katod", "kutub",
    "songsang", "pincang", "penerus", "cahaya", "semikonduktor", "kekutuban",
  ],
  transistor: [
    "transistor", "penguat", "menguatkan", "ganda", "menggandakan", "suis automatik",
    "automatik", "tapak", "base", "pemungut", "collector", "pengeluar", "emitter",
    "tiga kaki", "penderia", "npn", "pnp", "isyarat",
  ],
  pemuat: [
    "pemuat", "kapasitor", "capacitor", "simpan", "menyimpan", "cas", "nyahcas",
    "menyahcas", "sementara", "farad", "mikrofarad", "stabil", "menstabilkan", "penapis", "pemasaan",
  ],
  pembaz: [
    "pembaz", "buzzer", "bunyi", "penggera", "amaran", "kecemasan", "audio", "getaran",
    "output", "loceng", "isyarat bunyi", "bip",
  ],
};

function searchComponentsLocally(rawQuery: string): SearchResultItem[] {
  const q = rawQuery.toLowerCase().trim();
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);

  const scored = ELECTRONIC_COMPONENTS.map((comp, idx) => {
    const keywords = COMPONENT_KEYWORDS[comp.id];
    const slideNumber =
      TEACHING_SLIDES.find((s) => s.componentId === comp.id)?.slideNumber ?? idx + 2;
    const corpus = `${comp.name} ${comp.englishName} ${comp.category} ${comp.shortDesc} ${comp.textbookFunction} ${comp.keyFacts.join(" ")} ${comp.circuitApplication}`.toLowerCase();

    let hits = 0;
    for (const kw of keywords) {
      if (q.includes(kw)) {
        hits += kw.includes(" ") ? 3.2 : 2.4;
      } else if (tokens.some((tok) => kw.includes(tok) || tok.includes(kw))) {
        hits += 1.3;
      }
    }
    for (const tok of tokens) {
      if (corpus.includes(tok)) {
        hits += 0.9;
      }
    }
    if (q.includes(comp.id) || q.includes(comp.englishName.toLowerCase())) {
      hits += 4;
    }

    const similarity = hits === 0 ? 0.12 : Math.min(0.98, Number((0.42 + Math.min(hits, 8) * 0.07).toFixed(2)));
    return {
      id: comp.id,
      name: comp.name,
      englishName: comp.englishName,
      slideNumber,
      summary: comp.shortDesc,
      similarity,
      hits,
    };
  })
    .sort((a, b) => b.hits - a.hits || b.similarity - a.similarity)
    .slice(0, 3)
    .map(({ hits: _hits, ...rest }) => rest);

  return scored;
}

export function ComponentSearchBar({
  onSelectFor3D,
  onSelectForSlide,
}: ComponentSearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setError(null);
    const matched = searchComponentsLocally(trimmed);
    setResults(matched);
    setIsLoading(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#101827] p-5 md:p-6">
      <div className="flex flex-col gap-1 mb-4">
        <h3 className="text-lg font-semibold text-slate-100">
          Carian Pintar Komponen Elektronik
        </h3>
        <p className="text-sm text-slate-400">
          Taip fungsi, simptom litar atau kegunaan dalam bahasa semula jadi untuk memadankan komponen yang tepat.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Contoh: komponen untuk mengehadkan arus atau menyimpan cas..."
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#090D16] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="h-11 px-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isLoading ? "Memadan..." : "Cari Komponen"}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3 text-xs text-slate-400">
        <span>Cuba cari:</span>
        {EXAMPLE_QUERIES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setQuery(example);
              runSearch(example);
            }}
            className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 cursor-pointer"
          >
            {example}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg border border-red-500/40 bg-red-950/30 text-sm text-red-200">
          {error}
        </div>
      )}

      {results && results.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-800 space-y-2.5">
          {results.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#090D16] border border-slate-800"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
                  <span className="font-mono text-cyan-400 tabular-nums">
                    Padanan {Math.round(item.similarity * 100)}%
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{idx === 0 ? "Paling Tepat" : "Berkaitan"}</span>
                  <span aria-hidden="true">·</span>
                  <span>Slaid {item.slideNumber}</span>
                </div>
                <p className="text-base font-semibold text-slate-100">
                  {item.name} ({item.englishName})
                </p>
                <p className="text-sm text-slate-400">{item.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectFor3D(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5 text-cyan-400" />
                  Lihat 3D
                </button>
                <button
                  type="button"
                  onClick={() => onSelectForSlide(item.slideNumber)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-xs font-medium text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Buka Slaid
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
