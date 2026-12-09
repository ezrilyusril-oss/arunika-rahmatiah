export type Screen = 'WELCOME' | 'MAP' | 'LEVEL' | 'REFLECTION' | 'PROFILE';

export type StatKey = 'percayaDiri' | 'relasiSosial' | 'fokusBelajar' | 'kesehatanEmosi';

export type Stats = Record<StatKey, number>;

export type BimoMood = 'happy' | 'excited' | 'thinking' | 'proud' | 'calm';

export type ThemeAccentId = 'coral' | 'yellow' | 'mint' | 'blue' | 'purple';

export interface ThemeAccentOption {
  id: ThemeAccentId;
  name: string;
  hex: string;
}

export interface AvatarOption {
  emoji: string;
  label: string;
}

export type AccessorySlot = 'hat' | 'glasses' | 'bag' | 'sticker';

export interface AccessoryItem {
  id: string;
  slot: AccessorySlot;
  emoji: string;
  name: string;
  price: number;
  description: string;
}

export interface EquippedAccessories {
  hat?: string;
  glasses?: string;
  bag?: string;
  sticker?: string;
}

export interface RadarInterests {
  kreatif: number;
  sosial: number;
  analitis: number;
  teknis: number;
  organisasi: number;
  empati: number;
}

export interface BadgeInfo {
  id: string;
  emoji: string;
  name: string;
  description: string;
  hidden?: boolean;
}

export interface LevelZoneInfo {
  id: number;
  title: string;
  subtitle: string;
  topic: string;
  emoji: string;
  color: string;
  mapX: number; // percentage on SVG map (0-100)
  mapY: number; // percentage on SVG map (0-100)
  badge: BadgeInfo;
  bimoPrompt: string;
  bimoComment: string;
}

export interface JournalEntry {
  levelId: number;
  moodEmoji: string;
  moodLabel: string;
  text: string;
  skipped: boolean;
}

export interface RoadmapPlan {
  kelas10: string;
  kelas11: string;
  kelas12: string;
}

export interface SurpriseEvent {
  id: string;
  emoji: string;
  title: string;
  story: string;
  choices: Array<{
    label: string;
    outcome: string;
    effects: Partial<Stats>;
    coins: number;
  }>;
}

export const THEME_ACCENTS: ThemeAccentOption[] = [
  { id: 'coral', name: 'Koral Hangat', hex: '#ff6b5b' },
  { id: 'yellow', name: 'Kuning Cerah', hex: '#ffc933' },
  { id: 'mint', name: 'Mint Segar', hex: '#3ec7a0' },
  { id: 'blue', name: 'Biru Langit', hex: '#5aa9ff' },
  { id: 'purple', name: 'Ungu Imajinasi', hex: '#9b7bff' },
];

export const AVATARS: AvatarOption[] = [
  { emoji: '🦊', label: 'Rubah Cerdik' },
  { emoji: '🐼', label: 'Panda Tenang' },
  { emoji: '🐯', label: 'Harimau Pemberani' },
  { emoji: '🐰', label: 'Kelinci Ramah' },
  { emoji: '🦉', label: 'Burung Hantu Bijak' },
  { emoji: '🐙', label: 'Gurita Multitalenta' },
];

export const ACCESSORIES: AccessoryItem[] = [
  { id: 'hat-cap', slot: 'hat', emoji: '🧢', name: 'Topi Santai', price: 15, description: 'Bikin gaya makin asyik di Kota Langkah.' },
  { id: 'hat-grad', slot: 'hat', emoji: '🎓', name: 'Topi Cendekia', price: 30, description: 'Simbol semangat eksplorasi belajar.' },
  { id: 'hat-crown', slot: 'hat', emoji: '👑', name: 'Mahkota Bintang', price: 45, description: 'Hadiah bagi penjelajah percaya diri.' },
  { id: 'glass-cool', slot: 'glasses', emoji: '🕶️', name: 'Kacamata Kece', price: 20, description: 'Tetap tenang menghadapi situasi apa pun.' },
  { id: 'glass-nerd', slot: 'glasses', emoji: '🤓', name: 'Kacamata Fokus', price: 20, description: 'Membantu jeli membaca situasi teman.' },
  { id: 'bag-school', slot: 'bag', emoji: '🎒', name: 'Tas Petualang', price: 25, description: 'Muat banyak catatan refleksi dan ide.' },
  { id: 'bag-compass', slot: 'bag', emoji: '🧭', name: 'Kompas Arah', price: 35, description: 'Penunjuk arah menuju masa depan.' },
  { id: 'stk-sparkle', slot: 'sticker', emoji: '✨', name: 'Stiker Kilau', price: 15, description: 'Energi positif ke mana pun melangkah.' },
  { id: 'stk-bolt', slot: 'sticker', emoji: '⚡', name: 'Stiker Semangat', price: 25, description: 'Pengingat untuk berani mencoba hal baru.' },
];

export const STAT_META: Array<{
  key: StatKey;
  emoji: string;
  label: string;
  barColor: string;
  strengthDesc: string;
  growthTip: string;
}> = [
  {
    key: 'percayaDiri',
    emoji: '💪',
    label: 'Percaya Diri',
    barColor: '#ff6b5b',
    strengthDesc:
      'Kamu berani menyapa, mencoba hal baru, dan mengungkapkan pendapat dengan jujur tanpa takut berbeda.',
    growthTip:
      'Mulailah dengan target kecil yang aman, seperti menyampaikan 1 ide di kelompok atau menyapa teman baru minggu ini.',
  },
  {
    key: 'relasiSosial',
    emoji: '🤝',
    label: 'Relasi Sosial',
    barColor: '#5aa9ff',
    strengthDesc:
      'Kamu peka membaca perasaan teman dan mampu merespons dengan hangat sehingga suasana kelompok jadi nyaman.',
    growthTip:
      'Luangkan waktu mendengarkan cerita teman secara utuh tanpa langsung menyela atau membandingkan pengalaman.',
  },
  {
    key: 'fokusBelajar',
    emoji: '📚',
    label: 'Fokus Belajar',
    barColor: '#ffc933',
    strengthDesc:
      'Kamu mampu menata prioritas harian, menepis gangguan layar sesaat, dan menjaga keseimbangan antara belajar serta istirahat.',
    growthTip:
      'Coba blok fokus 25 menit dengan HP diletakkan di luar jangkauan tangan, lalu beri dirimu jeda 5 menit.',
  },
  {
    key: 'kesehatanEmosi',
    emoji: '😊',
    label: 'Kesehatan Emosi',
    barColor: '#3ec7a0',
    strengthDesc:
      'Kamu mengenali sinyal emosi dalam dirimu dan tahu cara menenangkan diri sebelum mengambil keputusan.',
    growthTip:
      'Saat mulai terasa sesak atau kesal, praktikkan napas 4-4-6 selama satu menit atau tulis perasaanmu di buku catatan.',
  },
];

export const LEVEL_ZONES: LevelZoneInfo[] = [
  {
    id: 1,
    title: 'Gerbang Sekolah',
    subtitle: 'Misi Kenalan di Halaman Sekolah',
    topic: 'Adaptasi Lingkungan Baru',
    emoji: '🏫',
    color: '#ff6b5b',
    mapX: 16,
    mapY: 74,
    badge: {
      id: 'badge-1',
      emoji: '🥇',
      name: 'Si Pemberani',
      description: 'Berani menyapa dan mengenal teman-teman baru di halaman sekolah.',
    },
    bimoComment: 'Wah, seru banget lihat caramu mengobrol dengan Raka, Sinta, Dito, dan Nadia!',
    bimoPrompt: 'Bagaimana perasaanmu setelah menyapa teman-teman dengan karakter yang berbeda-beda tadi?',
  },
  {
    id: 2,
    title: 'Kota Kenali Diri',
    subtitle: 'Geser Kartu: Aku Banget!',
    topic: 'Minat, Bakat & Kepribadian',
    emoji: '🎡',
    color: '#9b7bff',
    mapX: 36,
    mapY: 36,
    badge: {
      id: 'badge-2',
      emoji: '🧭',
      name: 'Penjelajah Diri',
      description: 'Menemukan peta minat unik dan kartu karakter dirimu sendiri.',
    },
    bimoComment: 'Keren! Setiap orang punya kombinasi minat yang unik—tidak ada yang lebih rendah atau lebih tinggi.',
    bimoPrompt: 'Dari kartu aktivitas tadi, kegiatan apa yang bikin kamu paling penasaran ingin mencobanya?',
  },
  {
    id: 3,
    title: 'Menara Waktu',
    subtitle: 'Susun Harimu & Tangkis Godaan',
    topic: 'Manajemen Waktu',
    emoji: '🏰',
    color: '#ffc933',
    mapX: 56,
    mapY: 68,
    badge: {
      id: 'badge-3',
      emoji: '⏳',
      name: 'Master Waktu',
      description: 'Menjaga energi harian dan menaklukkan Si Raja Menunda.',
    },
    bimoComment: 'Si Raja Menunda langsung mundur teratur! Ingat, jadwal terbaik adalah jadwal yang manusiawi buatmu.',
    bimoPrompt: 'Godaan apa yang paling sering bikin fokusmu buyar, dan trik apa yang mau kamu pakai besok?',
  },
  {
    id: 4,
    title: 'Taman Pertemanan',
    subtitle: 'Detektif Perasaan, Grup Chat & Napas Tenang',
    topic: 'Empati, Anti-Bullying & Emosi',
    emoji: '🌳',
    color: '#3ec7a0',
    mapX: 74,
    mapY: 34,
    badge: {
      id: 'badge-4',
      emoji: '🤝',
      name: 'Sahabat Sejati',
      description: 'Peka menjaga perasaan teman di dunia nyata maupun grup chat.',
    },
    bimoComment: 'Keberanian bersikap lembut dan asertif di grup chat itu bukan hal kecil, lho. Salut!',
    bimoPrompt: 'Saat suasana hati atau grup chat terasa panas, hal apa yang paling membantumu tetap tenang?',
  },
  {
    id: 5,
    title: 'Puncak Masa Depan',
    subtitle: 'Bangun Jembatan & Wawancara Profesi',
    topic: 'Karier & Penjurusan',
    emoji: '⛰️',
    color: '#5aa9ff',
    mapX: 88,
    mapY: 62,
    badge: {
      id: 'badge-5',
      emoji: '🚀',
      name: 'Perancang Masa Depan',
      description: 'Menghubungkan minat, pelajaran, dan rencana 3 tahun SMA.',
    },
    bimoComment: 'Dari puncak ini, masa depan terasa jauh lebih jelas karena kamu sudah menyusun langkah awalnya.',
    bimoPrompt: 'Satu langkah paling realistis apa yang ingin kamu mulai bulan ini untuk peta jalanmu?',
  },
];

export const HIDDEN_BADGES: BadgeInfo[] = [
  {
    id: 'hidden-shy-helper',
    emoji: '🕊️',
    name: 'Penolong Diam-diam',
    description: 'Menemukan cara lembut mendekati Raka si pemalu atau menolong teman dengan tulus.',
    hidden: true,
  },
  {
    id: 'hidden-calm-storm',
    emoji: '🌊',
    name: 'Tenang di Badai',
    description: 'Menyelesaikan latihan Napas Tenang dan meredam konflik grup chat dengan damai.',
    hidden: true,
  },
  {
    id: 'hidden-curious-soul',
    emoji: '🔭',
    name: 'Jiwa Penasaran',
    description: 'Menggeser minimal 2 kartu ke atas ("Penasaran!") untuk mencoba hal baru.',
    hidden: true,
  },
  {
    id: 'hidden-slayer',
    emoji: '🛡️',
    name: 'Penjaga Fokus',
    description: 'Menangkis godaan layar dan mengalahkan Si Raja Menunda dengan kebiasaan baik.',
    hidden: true,
  },
];

export const SURPRISE_EVENTS: SurpriseEvent[] = [
  {
    id: 'evt-rain',
    emoji: '🌧️',
    title: 'Kejadian Tak Terduga: Hujan Deras Sepulang Sekolah!',
    story: 'Hujan turun deras tepat saat bel pulang berbunyi. Di dekat gerbang, Raka terlihat bingung karena lupa membawa payung.',
    choices: [
      {
        label: 'Ajak Raka berteduh bareng di lobi sambil berbagi camilan.',
        outcome: 'Raka tersenyum lega! Obrolan singkat di tengah hujan bikin kalian jadi lebih akrab.',
        effects: { relasiSosial: 6, kesehatanEmosi: 4 },
        coins: 10,
      },
      {
        label: 'Pinjamkan jas hujan cadanganmu atau tunggu hujan reda bersama teman lain.',
        outcome: 'Tindakan ringanmu bikin suasana pulang tetap hangat meski cuaca mendung.',
        effects: { percayaDiri: 5, relasiSosial: 5 },
        coins: 10,
      },
    ],
  },
  {
    id: 'evt-praise',
    emoji: '📓',
    title: 'Kejadian Tak Terduga: Catatanmu Dipuji Guru!',
    story: 'Saat berkeliling kelas, wali kelas memuji kerapian catatanmu dan meminta izin memotretnya sebagai contoh untuk kelas.',
    choices: [
      {
        label: 'Ucapkan terima kasih dan tawarkan teman sebangku untuk belajar bareng.',
        outcome: 'Rasa percaya dirimu tumbuh sekaligus menularkan semangat positif ke teman!',
        effects: { percayaDiri: 6, fokusBelajar: 5 },
        coins: 10,
      },
      {
        label: 'Tersenyum senang dan catat hal apa yang bikin caramu belajar hari ini efektif.',
        outcome: 'Kamu makin sadar strategi belajar yang cocok dengan gaya dirimu.',
        effects: { fokusBelajar: 7, kesehatanEmosi: 4 },
        coins: 10,
      },
    ],
  },
  {
    id: 'evt-wifi',
    emoji: '🔋',
    title: 'Kejadian Tak Terduga: Baterai HP Lowbat 5%!',
    story: 'Sepulang sekolah, baterai HP-mu habis total dan charger tertinggal di rumah. Tiba-tiba soremu jadi sunyi tanpa notifikasi.',
    choices: [
      {
        label: 'Manfaatkan waktu sunyi ini untuk jalan santai atau menggambar di buku sketsa.',
        outcome: 'Pikiranmu terasa jauh lebih ringan dan segar tanpa gangguan layar!',
        effects: { kesehatanEmosi: 7, fokusBelajar: 4 },
        coins: 10,
      },
      {
        label: 'Ajak keluarga mengobrol santai di ruang tengah sambil minum teh.',
        outcome: 'Obrolan hangat bersama keluarga bikin energimu terisi penuh lagi.',
        effects: { relasiSosial: 6, kesehatanEmosi: 5 },
        coins: 10,
      },
    ],
  },
];

export const SEVEN_DAY_CHALLENGES = [
  {
    id: 'ch-greet',
    emoji: '👋',
    title: 'Menyapa 1 teman baru atau teman yang jarang diajak ngobrol',
    tip: 'Cukup tanya kabar atau pinjam catatan dengan senyum ramah.',
  },
  {
    id: 'ch-focus',
    emoji: '📵',
    title: 'Belajar fokus 25 menit tanpa menyentuh HP sama sekali',
    tip: 'Taruh HP di tas atau aktifkan mode Jangan Ganggu sebentar.',
  },
  {
    id: 'ch-kindness',
    emoji: '💌',
    title: 'Mengirim 1 pesan semangat atau apresiasi tulus ke teman',
    tip: 'Ucapan sederhana seperti "Semangat hari ini ya!" bisa mengubah hari seseorang.',
  },
];

export function clampStat(val: number): number {
  return Math.max(0, Math.min(100, val));
}

export function getPlayerRank(xp: number): { level: number; title: string; nextXp: number; progress: number } {
  const level = Math.floor(xp / 100) + 1;
  const titles = [
    'Penjelajah Pemula',
    'Sahabat Hangat',
    'Pengatur Irama',
    'Penjaga Empati',
    'Perancang Masa Depan',
    'Bintang Kota Langkah',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  const currentFloor = (level - 1) * 100;
  const progress = Math.min(100, xp - currentFloor);
  return { level, title, nextXp: level * 100, progress };
}
