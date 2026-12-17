export type ComponentId =
  | "suis"
  | "perintang"
  | "diod"
  | "transistor"
  | "pemuat"
  | "pembaz";

export interface ElectronicComponentInfo {
  id: ComponentId;
  name: string;
  englishName: string;
  category: "Kawalan" | "Pasif" | "Semikonduktor" | "Output";
  polarity: string;
  unitOrCode: string;
  imageUrl: string;
  shortDesc: string;
  textbookFunction: string;
  keyFacts: string[];
  circuitApplication: string;
  modelPartsSummary: string;
  accentHex: string;
}

export const ELECTRONIC_COMPONENTS: ElectronicComponentInfo[] = [
  {
    id: "suis",
    name: "Suis",
    englishName: "Switch",
    category: "Kawalan",
    polarity: "Tiada kekutuban",
    unitOrCode: "SPST / SPDT",
    imageUrl: "/src/assets/images/comp_suis_1797474327577.jpg",
    shortDesc: "Menyambung dan memutuskan aliran arus elektrik dalam litar.",
    textbookFunction:
      "Komponen kawalan yang berfungsi menyambung (litar tertutup) dan memutuskan (litar terbuka) aliran arus elektrik mengikut keperluan pengguna.",
    keyFacts: [
      "Litar tertutup: Arus mengalir apabila sesentuh suis disambungkan.",
      "Litar terbuka: Arus terhenti apabila sesentuh suis diputuskan.",
      "Jenis lazim: Suis togel, suis tekan tutup, suis tekan buka dan suis gelongsor.",
    ],
    circuitApplication: "Mengawal bekalan kuasa utama lampu suluh, kipas atau sistem penggera.",
    modelPartsSummary: "Tuas krom boleh gerak, nat heksagon, sesendal, perumah dan 3 terminal pateri.",
    accentHex: "#06B6D4",
  },
  {
    id: "perintang",
    name: "Perintang",
    englishName: "Resistor",
    category: "Pasif",
    polarity: "Tiada kekutuban",
    unitOrCode: "Ohm (Ω)",
    imageUrl: "/src/assets/images/comp_perintang_1797474327366.jpg",
    shortDesc: "Mengehadkan pengaliran arus elektrik dan mengawal voltan dalam litar.",
    textbookFunction:
      "Komponen pasif yang mengehadkan atau menghalang pengaliran arus elektrik bagi melindungi komponen sensitif daripada rosak akibat arus berlebihan.",
    keyFacts: [
      "Nilai rintangan diukur dalam unit Ohm (Ω) menggunakan kod jalur warna.",
      "Boleh disambung tanpa mengira kutub positif atau negatif.",
      "Jenis utama: Perintang tetap (filem karbon) dan perintang boleh laras (meter upaya).",
    ],
    circuitApplication: "Melindungi LED daripada terbakar apabila disambung pada bateri 9V.",
    modelPartsSummary: "Teras seramik berkontur, 4 jalur kod warna (1 kΩ) dan kaki kuprum bersalut timah.",
    accentHex: "#F59E0B",
  },
  {
    id: "diod",
    name: "Diod",
    englishName: "Diode / LED",
    category: "Semikonduktor",
    polarity: "Berkutub (Anod + / Katod −)",
    unitOrCode: "A / K",
    imageUrl: "/src/assets/images/comp_diod_1797474328125.jpg",
    shortDesc: "Membenarkan arus elektrik mengalir dalam satu arah sahaja.",
    textbookFunction:
      "Komponen semikonduktor berkutub yang membenarkan arus elektrik mengalir dalam satu arah sahaja (pincang hadapan) dan menyekat aliran songsang.",
    keyFacts: [
      "Mempunyai dua terminal: Anod (+) dan Katod (−) yang ditanda jalur perak.",
      "Diod Pemancar Cahaya (LED) menukarkan tenaga elektrik terus kepada cahaya.",
      "Melindungi litar daripada kerosakan jika bateri dipasang secara terbalik.",
    ],
    circuitApplication: "Penunjuk kuasa LED dan penerus arus ulang-alik kepada arus terus.",
    modelPartsSummary: "Badan epoksi dengan jalur katod perak bersama LED merah lutsinar aktif.",
    accentHex: "#EF4444",
  },
  {
    id: "transistor",
    name: "Transistor",
    englishName: "Transistor (NPN)",
    category: "Semikonduktor",
    polarity: "3 Terminal (C, B, E)",
    unitOrCode: "NPN / PNP",
    imageUrl: "/src/assets/images/comp_transistor_1797474329138.jpg",
    shortDesc: "Bertindak sebagai suis automatik atau penguat arus elektrik.",
    textbookFunction:
      "Komponen semikonduktor tiga kaki yang berfungsi sebagai penguat arus elektrik dan sebagai suis elektronik automatik dalam litar kawalan.",
    keyFacts: [
      "Tiga kaki utama: Tapak (B - Base), Pemungut (C - Collector) dan Pengeluar (E - Emitter).",
      "Arus kecil pada kaki Tapak (B) mengawal arus lebih besar antara C dan E.",
      "Anak panah pada simbol NPN menghala keluar pada kaki Pengeluar (E).",
    ],
    circuitApplication: "Lampu jalan automatik (menggunakan LDR) dan penguat isyarat pembesar suara.",
    modelPartsSummary: "Pakej TO-92 permukaan rata hadapan dan 3 kaki logam pemungut, tapak, pengeluar.",
    accentHex: "#38BDF8",
  },
  {
    id: "pemuat",
    name: "Pemuat (Capacitor)",
    englishName: "Capacitor",
    category: "Pasif",
    polarity: "Berkutub (+ / −) bagi elektrolitik",
    unitOrCode: "Farad (F / µF)",
    imageUrl: "/src/assets/images/comp_pemuat_1797474329446.jpg",
    shortDesc: "Menyimpan dan menyahcas tenaga elektrik buat sementara waktu.",
    textbookFunction:
      "Komponen elektronik yang berfungsi menyimpan cas elektrik buat sementara waktu dan menyahcasnya semula apabila diperlukan oleh litar.",
    keyFacts: [
      "Kapasitan diukur dalam unit Farad (F), lazimnya mikrofarad (µF).",
      "Pemuat elektrolitik mempunyai kutub positif (+) dan negatif (−); kaki panjang ialah (+).",
      "Pemuat seramik tidak berkutub dan digunakan pada kapasitan kecil.",
    ],
    circuitApplication: "Menstabilkan voltan bekalan kuasa, litar pemasa dan penapis isyarat.",
    modelPartsSummary: "Silinder aluminium berlubang keselamatan atas, jalur negatif dan dua kaki tidak sama panjang.",
    accentHex: "#60A5FA",
  },
  {
    id: "pembaz",
    name: "Pembaz (Buzzer)",
    englishName: "Buzzer",
    category: "Output",
    polarity: "Berkutub (+ / −) bagi jenis piezo DC",
    unitOrCode: "dB / Hz",
    imageUrl: "/src/assets/images/comp_pembaz_1797474326519.jpg",
    shortDesc: "Menukarkan tenaga elektrik kepada bunyi sebagai isyarat penggera.",
    textbookFunction:
      "Komponen output (transduser) yang menukarkan tenaga elektrik kepada gelombang bunyi berfrekuensi jelas sebagai amaran atau penggera.",
    keyFacts: [
      "Mengeluarkan bunyi amaran apabila arus elektrik melalui cakera piezoelektrik.",
      "Tanda (+) pada perumah menunjukkan terminal positif.",
      "Jenis utama: Pembaz piezo dan pembaz elektromagnetik.",
    ],
    circuitApplication: "Sistem penggera keselamatan rumah, pengesan asap dan pemasa ketuhar.",
    modelPartsSummary: "Perumah akustik hitam, bukaan bunyi berjaring logam dan penanda kekutuban (+).",
    accentHex: "#10B981",
  },
];

export interface SlideDefinition {
  slideNumber: number;
  title: string;
  kicker: string;
  type: "intro" | "component" | "summary";
  componentId?: ComponentId;
  summaryPoints?: string[];
}

export const TEACHING_SLIDES: SlideDefinition[] = [
  {
    slideNumber: 1,
    title: "Pengenalan kepada Sistem Elektronik",
    kicker: "Reka Cipta Tingkatan 5 · SK 11.3 · SP 11.3.1",
    type: "intro",
  },
  {
    slideNumber: 2,
    title: "Suis",
    kicker: "Komponen Kawalan · Slaid 2 daripada 8",
    type: "component",
    componentId: "suis",
  },
  {
    slideNumber: 3,
    title: "Perintang",
    kicker: "Komponen Pasif · Slaid 3 daripada 8",
    type: "component",
    componentId: "perintang",
  },
  {
    slideNumber: 4,
    title: "Diod",
    kicker: "Komponen Semikonduktor · Slaid 4 daripada 8",
    type: "component",
    componentId: "diod",
  },
  {
    slideNumber: 5,
    title: "Transistor",
    kicker: "Komponen Semikonduktor · Slaid 5 daripada 8",
    type: "component",
    componentId: "transistor",
  },
  {
    slideNumber: 6,
    title: "Pemuat (Capacitor)",
    kicker: "Komponen Penyimpan Cas · Slaid 6 daripada 8",
    type: "component",
    componentId: "pemuat",
  },
  {
    slideNumber: 7,
    title: "Pembaz (Buzzer)",
    kicker: "Komponen Output Bunyi · Slaid 7 daripada 8",
    type: "component",
    componentId: "pembaz",
  },
  {
    slideNumber: 8,
    title: "Rumusan Pembelajaran",
    kicker: "Integrasi SK 11.3 · Sedia untuk Cabaran Kuiz",
    type: "summary",
  },
];

export interface QuizQuestion {
  id: string;
  levelNumber: number;
  levelName: string;
  componentId: ComponentId;
  promptType: "text" | "symbol" | "photo";
  symbolComponent?: ComponentId;
  photoUrl?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export const ELECTRO_QUEST_LEVELS = [
  { level: 1, name: "Switch Detective", componentId: "suis" as ComponentId, subtitle: "Kawalan Sambungan Litar" },
  { level: 2, name: "Resistor Challenge", componentId: "perintang" as ComponentId, subtitle: "Had Arus & Perlindungan" },
  { level: 3, name: "Diode Mission", componentId: "diod" as ComponentId, subtitle: "Aliran Arus Sehala" },
  { level: 4, name: "Transistor Master", componentId: "transistor" as ComponentId, subtitle: "Suis Automatik & Penguat" },
  { level: 5, name: "Capacitor Puzzle", componentId: "pemuat" as ComponentId, subtitle: "Simpanan Cas Sementara" },
  { level: 6, name: "Buzzer Final Boss", componentId: "pembaz" as ComponentId, subtitle: "Output Bunyi & Litar Bersepadu" },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Level 1: Switch Detective
  {
    id: "q1",
    levelNumber: 1,
    levelName: "Switch Detective",
    componentId: "suis",
    promptType: "symbol",
    symbolComponent: "suis",
    question: "Kenal pasti komponen elektronik bagi simbol piawai litar di atas dan fungsi utamanya.",
    options: [
      "Suis — menyambung dan memutuskan aliran arus elektrik dalam litar",
      "Perintang — mengehadkan pengaliran arus elektrik yang tinggi",
      "Diod — membenarkan arus mengalir dalam satu arah sahaja",
      "Pemuat — menyimpan tenaga elektrik buat sementara waktu",
    ],
    correctIndex: 0,
    explanation:
      "Simbol sesentuh terbuka/tertutup ini mewakili Suis, yang berfungsi menyambung (ON) dan memutuskan (OFF) aliran arus elektrik.",
    points: 10,
  },
  {
    id: "q2",
    levelNumber: 1,
    levelName: "Switch Detective",
    componentId: "suis",
    promptType: "photo",
    photoUrl: "/src/assets/images/comp_suis_1797474327577.jpg",
    question:
      "Apabila tuas suis togel berada dalam kedudukan litar terbuka (OFF), apakah yang berlaku kepada aliran arus elektrik?",
    options: [
      "Arus elektrik meningkat dua kali ganda ke beban",
      "Aliran arus elektrik terhenti kerana litar terputus",
      "Arus elektrik bertukar arah ke terminal negatif",
      "Tenaga elektrik disimpan di dalam perumah suis",
    ],
    correctIndex: 1,
    explanation:
      "Dalam keadaan litar terbuka, laluan pengalir terputus secara fizikal menyebabkan arus elektrik tidak dapat mengalir ke komponen beban.",
    points: 10,
  },
  // Level 2: Resistor Challenge
  {
    id: "q3",
    levelNumber: 2,
    levelName: "Resistor Challenge",
    componentId: "perintang",
    promptType: "photo",
    photoUrl: "/src/assets/images/comp_perintang_1797474327366.jpg",
    question:
      "Mengapakah perintang (seperti yang ditunjukkan dalam gambar) sering disambung secara siri bersama LED?",
    options: [
      "Untuk menghasilkan bunyi penggera apabila litar dihidupkan",
      "Untuk membolehkan arus mengalir dalam satu arah sahaja",
      "Untuk mengehadkan arus elektrik supaya LED tidak rosak atau terbakar",
      "Untuk menguatkan voltan bateri supaya cahaya LED menjadi lebih malap",
    ],
    correctIndex: 2,
    explanation:
      "Perintang bertindak menghadkan pengaliran arus elektrik yang berlebihan agar komponen sensitif seperti LED beroperasi dengan selamat.",
    points: 10,
  },
  {
    id: "q4",
    levelNumber: 2,
    levelName: "Resistor Challenge",
    componentId: "perintang",
    promptType: "symbol",
    symbolComponent: "perintang",
    question: "Apakah unit ukuran bagi komponen yang diwakili oleh simbol piawai di atas?",
    options: [
      "Farad (F)",
      "Volt (V)",
      "Ohm (Ω)",
      "Hertz (Hz)",
    ],
    correctIndex: 2,
    explanation:
      "Simbol zig-zag atau kotak segi empat ini ialah Perintang, dan nilai rintangannya diukur dalam unit Ohm (Ω).",
    points: 10,
  },
  // Level 3: Diode Mission
  {
    id: "q5",
    levelNumber: 3,
    levelName: "Diode Mission",
    componentId: "diod",
    promptType: "symbol",
    symbolComponent: "diod",
    question: "Bagaimanakah diod mengawal pengaliran arus elektrik dalam suatu sistem elektronik?",
    options: [
      "Membenarkan arus mengalir dari Anod ke Katod dalam satu arah sahaja",
      "Menyimpan cas elektrik dan melepaskannya apabila bekalan dimatikan",
      "Memutuskan litar secara automatik apabila suhu meningkat",
      "Menukarkan arus terus kepada gelombang bunyi amaran",
    ],
    correctIndex: 0,
    explanation:
      "Diod ialah komponen semikonduktor berkutub yang hanya membenarkan arus mengalir satu hala iaitu dari Anod (+) ke Katod (−).",
    points: 10,
  },
  {
    id: "q6",
    levelNumber: 3,
    levelName: "Diode Mission",
    componentId: "diod",
    promptType: "photo",
    photoUrl: "/src/assets/images/comp_diod_1797474328125.jpg",
    question:
      "Pada komponen diod penerus 1N4007 dalam gambar, apakah yang ditunjukkan oleh jalur berwarna perak di satu hujungnya?",
    options: [
      "Terminal Anod (positif)",
      "Terminal Katod (negatif)",
      "Nilai rintangan 100 Ohm",
      "Kaki Tapak transistor",
    ],
    correctIndex: 1,
    explanation:
      "Jalur perak pada badan diod silinder menandakan terminal Katod (−) bagi membantu pemasangan kekutuban yang betul.",
    points: 10,
  },
  // Level 4: Transistor Master
  {
    id: "q7",
    levelNumber: 4,
    levelName: "Transistor Master",
    componentId: "transistor",
    promptType: "symbol",
    symbolComponent: "transistor",
    question: "Namakan tiga terminal bagi komponen semikonduktor pada simbol piawai di atas.",
    options: [
      "Anod, Katod dan Get",
      "Positif, Negatif dan Bumi",
      "Tapak (B), Pemungut (C) dan Pengeluar (E)",
      "Primer, Sekunder dan Teras",
    ],
    correctIndex: 2,
    explanation:
      "Transistor BJT mempunyai tiga kaki iaitu Tapak (Base, B), Pemungut (Collector, C) dan Pengeluar (Emitter, E).",
    points: 10,
  },
  {
    id: "q8",
    levelNumber: 4,
    levelName: "Transistor Master",
    componentId: "transistor",
    promptType: "photo",
    photoUrl: "/src/assets/images/comp_transistor_1797474329138.jpg",
    question:
      "Dalam projek lampu taman automatik yang menyala pada waktu malam, apakah peranan utama transistor?",
    options: [
      "Sebagai suis automatik yang menghidupkan lampu apabila menerima isyarat kecil pada kaki Tapak",
      "Sebagai sumber voltan utama menggantikan bateri 9V",
      "Sebagai perintang tetap yang menyekat cahaya matahari",
      "Sebagai komponen output yang mengeluarkan bunyi penggera",
    ],
    correctIndex: 0,
    explanation:
      "Transistor bertindak sebagai suis automatik (atau penguat arus) — arus kecil pada kaki Tapak (B) mencetuskan arus besar antara C dan E.",
    points: 10,
  },
  // Level 5: Capacitor Puzzle
  {
    id: "q9",
    levelNumber: 5,
    levelName: "Capacitor Puzzle",
    componentId: "pemuat",
    promptType: "symbol",
    symbolComponent: "pemuat",
    question: "Apakah fungsi utama Pemuat (Capacitor) seperti yang diwakili oleh simbol piawai di atas?",
    options: [
      "Menukarkan tenaga elektrik kepada cahaya merah",
      "Menyimpan dan menyahcas tenaga elektrik buat sementara waktu",
      "Memutuskan litar secara kekal apabila arus terlalu tinggi",
      "Menggandakan isyarat audio pada pembesar suara",
    ],
    correctIndex: 1,
    explanation:
      "Pemuat menyimpan cas elektrik buat sementara waktu dan menyahcaskannya semula bagi menstabilkan voltan atau menghasilkan lengahan masa.",
    points: 10,
  },
  {
    id: "q10",
    levelNumber: 5,
    levelName: "Capacitor Puzzle",
    componentId: "pemuat",
    promptType: "photo",
    photoUrl: "/src/assets/images/comp_pemuat_1797474329446.jpg",
    question:
      "Berdasarkan gambar pemuat elektrolitik tersebut, bagaimanakah cara mengenal pasti kaki negatif (−) sebelum memateri pada papan litar?",
    options: [
      "Kaki yang lebih panjang dengan jalur berwarna merah",
      "Kaki di bahagian jalur bertanda negatif (−) dan lebih pendek",
      "Kedua-dua kaki tiada kekutuban dan boleh dipasang secara bebas",
      "Kaki tengah di antara tiga terminal logam",
    ],
    correctIndex: 1,
    explanation:
      "Pemuat elektrolitik ialah komponen berkutub; kaki negatif (−) ditandai dengan jalur sisi bercorak tanda tolak dan mempunyai kaki yang lebih pendek.",
    points: 10,
  },
  // Level 6: Buzzer Final Boss
  {
    id: "q11",
    levelNumber: 6,
    levelName: "Buzzer Final Boss",
    componentId: "pembaz",
    promptType: "symbol",
    symbolComponent: "pembaz",
    question:
      "Apakah perubahan bentuk tenaga yang berlaku apabila Pembaz (Buzzer) diaktifkan dalam litar penggera?",
    options: [
      "Tenaga haba kepada tenaga elektrik",
      "Tenaga elektrik kepada tenaga bunyi",
      "Tenaga kimia kepada tenaga cahaya",
      "Tenaga kinetik kepada tenaga keupayaan",
    ],
    correctIndex: 1,
    explanation:
      "Pembaz ialah komponen output yang menukarkan tenaga elektrik kepada gelombang bunyi sebagai isyarat penggera atau amaran.",
    points: 10,
  },
  {
    id: "q12",
    levelNumber: 6,
    levelName: "Buzzer Final Boss",
    componentId: "pembaz",
    promptType: "photo",
    photoUrl: "/src/assets/images/comp_pembaz_1797474326519.jpg",
    question:
      "CABARAN BOS AKHIR: Dalam litar penggera pintu, suis mikro ditutup, arus dihadkan ke tapak transistor untuk memacu pembaz. Jika diod dipasang secara songsang sebelum pembaz, apakah yang akan terjadi?",
    options: [
      "Pembaz akan berbunyi lebih kuat kerana voltan berganda",
      "Pembaz tidak akan berbunyi kerana diod menyekat pengaliran arus songsang",
      "Perintang akan bertukar menjadi pemuat secara automatik",
      "Suis akan terus terbakar walaupun litar terbuka",
    ],
    correctIndex: 1,
    explanation:
      "Hebat! Diod hanya membenarkan arus mengalir satu arah sahaja (pincang hadapan). Jika dipasang songsang, arus disekat dan pembaz tidak menerima bekalan kuasa.",
    points: 10,
  },
];
