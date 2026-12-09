import React, { useEffect, useState } from 'react';
import { RadarInterests, Stats } from '../../types/game';
import { soundEngine } from '../../utils/sound';
import { KakBimoBubble } from '../KakBimo';

interface ActivityCard {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  color: string;
  axes: Partial<RadarInterests>;
}

const ACTIVITY_CARDS: ActivityCard[] = [
  { id: 'c1', emoji: '🎨', title: 'Menggambar & Desain Poster', desc: 'Main warna, tata letak, dan visual yang ekspresif.', color: '#ff6b5b', axes: { kreatif: 22 } },
  { id: 'c2', emoji: '🎤', title: 'Memimpin Rapat atau Diskusi', desc: 'Mengatur jalannya acara dan menyatukan ide teman.', color: '#ffc933', axes: { organisasi: 22, sosial: 10 } },
  { id: 'c3', emoji: '🔧', title: 'Bongkar & Mengulik Gadget', desc: 'Cari tahu cara kerja mesin, aplikasi, atau alat elektronik.', color: '#5aa9ff', axes: { teknis: 24, analitis: 8 } },
  { id: 'c4', emoji: '🐾', title: 'Merawat Hewan atau Tanaman', desc: 'Sabar merawat makhluk hidup agar tumbuh sehat.', color: '#3ec7a0', axes: { empati: 22 } },
  { id: 'c5', emoji: '🧩', title: 'Memecahkan Teka-teki Logika', desc: 'Menemukan pola tersembunyi di soal atau game strategi.', color: '#9b7bff', axes: { analitis: 24 } },
  { id: 'c6', emoji: '🎧', title: 'Mendengarkan Curhat Teman', desc: 'Jadi tempat nyaman bagi teman yang butuh didengar.', color: '#3ec7a0', axes: { empati: 20, sosial: 14 } },
  { id: 'c7', emoji: '🎬', title: 'Membuat Konten Video / Cerita', desc: 'Merangkai kisah seru lewat kamera atau tulisan.', color: '#ff6b5b', axes: { kreatif: 20, sosial: 8 } },
  { id: 'c8', emoji: '📅', title: 'Merancang Jadwal & Checklist', desc: 'Menyusun rencana acara supaya rapi dan tepat waktu.', color: '#ffc933', axes: { organisasi: 24 } },
  { id: 'c9', emoji: '🧪', title: 'Eksperimen Sains & Alam', desc: 'Mencoba hal baru untuk membuktikan rasa penasaran.', color: '#5aa9ff', axes: { analitis: 16, teknis: 16 } },
  { id: 'c10', emoji: '🤝', title: 'Aksi Sosial & Kerja Kelompok', desc: 'Mengajak banyak orang bergerak bareng untuk tujuan baik.', color: '#9b7bff', axes: { sosial: 22, empati: 10 } },
];

export function getCharacterArchetype(radar: RadarInterests): {
  title: string;
  emoji: string;
  tagline: string;
  color: string;
} {
  const entries = Object.entries(radar) as Array<[keyof RadarInterests, number]>;
  entries.sort((a, b) => b[1] - a[1]);
  const top = entries[0]?.[0] || 'kreatif';

  const map: Record<keyof RadarInterests, { title: string; emoji: string; tagline: string; color: string }> = {
    kreatif: { title: 'Sang Kreator Imajinatif', emoji: '🎨', tagline: 'Melihat dunia sebagai kanvas ide segar.', color: '#ff6b5b' },
    sosial: { title: 'Penggerak Hangat', emoji: '🌻', tagline: 'Menyalakan energi kebersamaan di mana pun berada.', color: '#ffc933' },
    analitis: { title: 'Detektif Pola & Logika', emoji: '🔍', tagline: 'Penasaran membongkar misteri dan mencari solusi jitu.', color: '#9b7bff' },
    teknis: { title: 'Arsitek Karya Nyata', emoji: '⚙️', tagline: 'Suka membangun, mengulik, dan mewujudkan ide jadi alat.', color: '#5aa9ff' },
    organisasi: { title: 'Kapten Strategi Rapi', emoji: '🧭', tagline: 'Andal menata langkah agar rencana berjalan mulus.', color: '#ffc933' },
    empati: { title: 'Penjaga Hati Teman', emoji: '💚', tagline: 'Peka merawat perasaan sesama dan lingkungan.', color: '#3ec7a0' },
  };
  return map[top];
}

export const RadarChartSvg: React.FC<{ radar: RadarInterests }> = ({ radar }) => {
  const axes: Array<{ key: keyof RadarInterests; label: string }> = [
    { key: 'kreatif', label: 'Kreatif' },
    { key: 'sosial', label: 'Sosial' },
    { key: 'empati', label: 'Empati' },
    { key: 'organisasi', label: 'Organisasi' },
    { key: 'analitis', label: 'Analitis' },
    { key: 'teknis', label: 'Teknis' },
  ];

  const cx = 150;
  const cy = 140;
  const maxR = 88;

  const getPoint = (idx: number, val: number) => {
    const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
    const r = (Math.max(15, Math.min(100, val)) / 100) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const polyPoints = axes
    .map((a, idx) => getPoint(idx, radar[a.key]).join(','))
    .join(' ');

  return (
    <svg viewBox="0 0 300 280" className="w-full max-w-[300px] mx-auto" aria-label="Grafik radar minat diri">
      {[25, 50, 75, 100].map((ring) => {
        const pts = axes
          .map((_, idx) => getPoint(idx, ring).join(','))
          .join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
        );
      })}
      {axes.map((a, idx) => {
        const [x, y] = getPoint(idx, 100);
        const [lx, ly] = getPoint(idx, 122);
        return (
          <g key={a.key}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="currentColor"
              fontSize="12"
              fontWeight="800"
            >
              {a.label}
            </text>
          </g>
        );
      })}
      <polygon
        points={polyPoints}
        fill="#ff6b5b"
        fillOpacity="0.45"
        stroke="#1f1b4d"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {axes.map((a, idx) => {
        const [px, py] = getPoint(idx, radar[a.key]);
        return <circle key={a.key} cx={px} cy={py} r="4.5" fill="#ffc933" stroke="#1f1b4d" strokeWidth="2" />;
      })}
    </svg>
  );
};

interface Level2Props {
  playerName: string;
  avatar: string;
  radar: RadarInterests;
  onUpdateRadar: (next: RadarInterests) => void;
  onUpdateStats: (delta: Partial<Stats>, xp: number, coins: number) => void;
  onUnlockHiddenBadge: (badgeId: string) => void;
  onCompleteLevel: () => void;
}

export const Level2KnowYourself: React.FC<Level2Props> = ({
  playerName,
  avatar,
  radar,
  onUpdateRadar,
  onUpdateStats,
  onUnlockHiddenBadge,
  onCompleteLevel,
}) => {
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [curiousCount, setCuriousCount] = useState<number>(0);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<string>('');

  const finished = cardIndex >= ACTIVITY_CARDS.length;
  const currentCard = ACTIVITY_CARDS[cardIndex];

  const handleDecision = (dir: 'right' | 'left' | 'up') => {
    if (finished || !currentCard) return;
    soundEngine.playSwipe();

    const nextRadar = { ...radar };
    const multiplier = dir === 'right' ? 1 : dir === 'up' ? 0.65 : 0.1;

    (Object.keys(currentCard.axes) as Array<keyof RadarInterests>).forEach((axis) => {
      const add = Math.round((currentCard.axes[axis] || 0) * multiplier);
      nextRadar[axis] = Math.min(100, nextRadar[axis] + add);
    });

    onUpdateRadar(nextRadar);

    if (dir === 'up') {
      const nextCurious = curiousCount + 1;
      setCuriousCount(nextCurious);
      if (nextCurious >= 2) {
        onUnlockHiddenBadge('hidden-curious-soul');
      }
      onUpdateStats({ percayaDiri: 2, kesehatanEmosi: 2 }, 10, 5);
    } else if (dir === 'right') {
      onUpdateStats({ percayaDiri: 3 }, 10, 5);
    } else {
      onUpdateStats({ kesehatanEmosi: 2 }, 10, 4);
    }

    setDragOffset({ x: 0, y: 0 });
    setDragStart(null);
    setCardIndex((prev) => prev + 1);
  };

  // Keyboard support
  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleDecision('right');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleDecision('left');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleDecision('up');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const archetype = getCharacterArchetype(radar);

  const handleDownloadCardImage = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No canvas context');

      ctx.fillStyle = '#fff6e0';
      ctx.fillRect(0, 0, 640, 400);

      ctx.fillStyle = archetype.color;
      ctx.fillRect(24, 24, 592, 352);

      ctx.strokeStyle = '#1f1b4d';
      ctx.lineWidth = 8;
      ctx.strokeRect(24, 24, 592, 352);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(46, 46, 548, 308);
      ctx.lineWidth = 5;
      ctx.strokeRect(46, 46, 548, 308);

      ctx.fillStyle = '#1f1b4d';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('KARTU KARAKTER · KOTA LANGKAH', 74, 90);

      ctx.font = '56px sans-serif';
      ctx.fillText(`${avatar} ${archetype.emoji}`, 74, 165);

      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(playerName, 74, 220);

      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(archetype.title, 74, 260);

      ctx.font = '18px sans-serif';
      ctx.fillText(archetype.tagline, 74, 298);

      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(
        `Kreatif ${radar.kreatif} · Sosial ${radar.sosial} · Analitis ${radar.analitis} · Teknis ${radar.teknis}`,
        74,
        334
      );

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `kartu-karakter-${playerName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = url;
      link.click();
      soundEngine.playCoin();
      setDownloadStatus('✅ Kartu karakter berhasil diunduh sebagai gambar PNG!');
    } catch {
      setDownloadStatus('⚠️ Browser tidak mengizinkan unduh otomatis, kamu bisa screenshot kartu di atas ya!');
    }
  };

  return (
    <div className="space-y-5">
      <div className="nb-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold text-[var(--nb-muted)]">
            Level 2 · Kota Kenali Diri
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Geser Kartu: Aku Banget!
          </h1>
        </div>

        <span className="px-3 py-1.5 rounded-[12px] border-[3px] border-[var(--nb-border)] bg-[#ffc933] text-[#1f1b4d] font-display font-extrabold text-sm tabular-nums">
          Kartu {Math.min(cardIndex + 1, ACTIVITY_CARDS.length)} / {ACTIVITY_CARDS.length}
        </span>
      </div>

      {!finished && currentCard ? (
        <div className="max-w-lg mx-auto space-y-4">
          <KakBimoBubble
            mood="thinking"
            message="Geser kartu ke KANAN (Aku banget!), KIRI (Bukan aku), atau ATAS (Penasaran!). Bisa pakai sentuhan, mouse, atau tombol panah!"
          />

          {/* Swipeable Card */}
          <div className="relative pt-2 pb-4 select-none touch-none">
            <div
              onPointerDown={(e) => {
                setDragStart({ x: e.clientX, y: e.clientY });
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragStart) return;
                setDragOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
              }}
              onPointerUp={() => {
                if (!dragStart) return;
                if (dragOffset.x > 75) handleDecision('right');
                else if (dragOffset.x < -75) handleDecision('left');
                else if (dragOffset.y < -75) handleDecision('up');
                else {
                  setDragOffset({ x: 0, y: 0 });
                  setDragStart(null);
                }
              }}
              style={{
                transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.06}deg)`,
              }}
              className="nb-card p-6 sm:p-8 text-center space-y-4 cursor-grab active:cursor-grabbing transition-transform duration-150"
            >
              {/* Direction hint overlay while dragging */}
              {dragOffset.x > 35 && (
                <div className="inline-block px-3 py-1 rounded-full border-2 border-[#1f1b4d] bg-[#3ec7a0] text-[#1f1b4d] font-display font-extrabold text-sm">
                  👉 AKU BANGET!
                </div>
              )}
              {dragOffset.x < -35 && (
                <div className="inline-block px-3 py-1 rounded-full border-2 border-[#1f1b4d] bg-[#ff6b5b] text-[#1f1b4d] font-display font-extrabold text-sm">
                  👈 BUKAN AKU
                </div>
              )}
              {dragOffset.y < -35 && Math.abs(dragOffset.x) <= 35 && (
                <div className="inline-block px-3 py-1 rounded-full border-2 border-[#1f1b4d] bg-[#ffc933] text-[#1f1b4d] font-display font-extrabold text-sm">
                  👆 PENASARAN!
                </div>
              )}

              <div
                className="w-24 h-24 mx-auto rounded-[22px] border-[3px] border-[var(--nb-border)] flex items-center justify-center text-6xl"
                style={{ backgroundColor: currentCard.color }}
                aria-hidden="true"
              >
                {currentCard.emoji}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                {currentCard.title}
              </h2>
              <p className="text-base font-semibold text-[var(--nb-muted)]">
                {currentCard.desc}
              </p>
            </div>
          </div>

          {/* Accessible Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleDecision('left')}
              className="nb-btn py-3 px-2 bg-[#ff6b5b] text-[#1f1b4d] font-display text-sm sm:text-base font-extrabold min-h-[54px]"
            >
              👈 Bukan Aku
            </button>
            <button
              type="button"
              onClick={() => handleDecision('up')}
              className="nb-btn py-3 px-2 bg-[#ffc933] text-[#1f1b4d] font-display text-sm sm:text-base font-extrabold min-h-[54px]"
            >
              👆 Penasaran!
            </button>
            <button
              type="button"
              onClick={() => handleDecision('right')}
              className="nb-btn py-3 px-2 bg-[#3ec7a0] text-[#1f1b4d] font-display text-sm sm:text-base font-extrabold min-h-[54px]"
            >
              👉 Aku Banget
            </button>
          </div>
        </div>
      ) : (
        /* Results: Radar Chart + Collectible Shareable Character Card */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch animate-pop">
          <div className="nb-card p-5 sm:p-6 flex flex-col items-center justify-center space-y-3">
            <h2 className="font-display text-2xl font-extrabold text-center">
              Grafik Radar Minatmu
            </h2>
            <RadarChartSvg radar={radar} />
          </div>

          <div className="nb-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--nb-muted)]">
                Kartu Karakter Kolektibel
              </p>
              <div
                className="nb-card-sm p-5 space-y-2 text-[#1f1b4d]"
                style={{ backgroundColor: archetype.color }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{avatar}</span>
                  <span className="text-4xl">{archetype.emoji}</span>
                </div>
                <div className="font-display text-2xl font-extrabold">{playerName}</div>
                <div className="font-display text-xl font-extrabold">{archetype.title}</div>
                <p className="text-sm font-bold">{archetype.tagline}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadCardImage}
                className="nb-btn w-full py-2.5 px-4 bg-[#5aa9ff] text-[#1f1b4d] font-display text-base font-extrabold"
              >
                🖼️ Simpan Kartu Karakter (PNG)
              </button>
              {downloadStatus && (
                <p className="text-xs font-extrabold text-center">{downloadStatus}</p>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playFanfare();
                  onCompleteLevel();
                }}
                className="nb-btn w-full py-3 px-5 bg-[#3ec7a0] text-[#1f1b4d] font-display text-lg font-extrabold"
              >
                Lanjut ke Kak Bimo!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
