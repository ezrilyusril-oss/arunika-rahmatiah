import React, { useEffect, useState } from 'react';
import { EquippedAccessories, Stats } from '../../types/game';
import { soundEngine } from '../../utils/sound';
import { KakBimoBubble } from '../KakBimo';
import { PlayerAvatarBadge } from '../PlayerAvatarBadge';

interface NpcCharacter {
  id: 'raka' | 'sinta' | 'dito' | 'nadia';
  name: string;
  trait: string;
  emoji: string;
  spotLabel: string;
  x: number;
  y: number;
  color: string;
  greeting: string;
  responses: Record<'greet' | 'ask' | 'help', { reply: string; stickerEarned: boolean; delta: Partial<Stats> }>;
}

const NPCS: NpcCharacter[] = [
  {
    id: 'raka',
    name: 'Raka',
    trait: 'Si Pemalu',
    emoji: '🐢',
    spotLabel: 'Bangku Taman',
    x: 20,
    y: 28,
    color: '#3ec7a0',
    greeting: 'Eh... h-hai. Aku Raka. Maaf ya lagi agak gugup di hari pertama...',
    responses: {
      greet: {
        reply: 'Makasih udah nyapa duluan... jujur aku tadi bingung mau ngomong sama siapa. Ini stiker pertemanan buatmu!',
        stickerEarned: true,
        delta: { relasiSosial: 6, percayaDiri: 5 },
      },
      ask: {
        reply: 'Aku dari SMP sebelah dan suka gambar komik. Senang banget ada yang nanya dengan lembut!',
        stickerEarned: true,
        delta: { relasiSosial: 7, kesehatanEmosi: 5 },
      },
      help: {
        reply: 'Wah, kamu bantuin cari ruang kelas X-2? Makasih banyak ya, aku jadi nggak takut lagi!',
        stickerEarned: true,
        delta: { relasiSosial: 8, kesehatanEmosi: 6 },
      },
    },
  },
  {
    id: 'sinta',
    name: 'Sinta',
    trait: 'Si Ceria',
    emoji: '🌻',
    spotLabel: 'Papan Mading',
    x: 78,
    y: 26,
    color: '#ffc933',
    greeting: 'Halooo! Seru banget kan halaman sekolahnya? Lagi lihat poster ekskul nih!',
    responses: {
      greet: {
        reply: 'Yey, kenalan baru! Semangat banget ketemu kamu di hari pertama. Nih stiker ceriaku!',
        stickerEarned: true,
        delta: { relasiSosial: 6, kesehatanEmosi: 5 },
      },
      ask: {
        reply: 'Aku lagi cek jadwal ekskul musik dan mading! Kamu suka kegiatan yang mana?',
        stickerEarned: true,
        delta: { percayaDiri: 6, relasiSosial: 5 },
      },
      help: {
        reply: 'Wah, kita tempel poster MPLS bareng? Kompak banget! Ayo tukeran stiker pertemanan!',
        stickerEarned: true,
        delta: { relasiSosial: 7, fokusBelajar: 4 },
      },
    },
  },
  {
    id: 'dito',
    name: 'Dito',
    trait: 'Si Jahil',
    emoji: '😜',
    spotLabel: 'Dekat Kantin',
    x: 24,
    y: 74,
    color: '#ff6b5b',
    greeting: 'Wih anak baru! Coba tebak, kantin sekolah ini jual es teh atau jual janji manis? Haha!',
    responses: {
      greet: {
        reply: 'Hahaha santai aja bro/sis, nggak usah tegang! Asik juga kamu disapa balik ramah.',
        stickerEarned: true,
        delta: { percayaDiri: 6, relasiSosial: 5 },
      },
      ask: {
        reply: 'Kalau nanya jajanan paling enak di kantin, tanya aku ahlinya! Nih stiker biar jadi sobat kantin.',
        stickerEarned: true,
        delta: { relasiSosial: 6, kesehatanEmosi: 4 },
      },
      help: {
        reply: 'Eh seriusan bawain botol minumku yang jatuh? Wah, kirain cuma bercanda. Respect deh!',
        stickerEarned: true,
        delta: { relasiSosial: 7, percayaDiri: 5 },
      },
    },
  },
  {
    id: 'nadia',
    name: 'Nadia',
    trait: 'Si Perfeksionis',
    emoji: '📝',
    spotLabel: 'Gerbang Kelas',
    x: 76,
    y: 72,
    color: '#5aa9ff',
    greeting: 'Sebentar ya, aku lagi ngecek ulang jadwal MPLS supaya nggak ada barang yang kelupaan.',
    responses: {
      greet: {
        reply: 'Halo! Maaf kalau aku kelihatan serius, aku cuma takut salah ruangan. Senang kenalan denganmu.',
        stickerEarned: true,
        delta: { relasiSosial: 5, fokusBelajar: 5 },
      },
      ask: {
        reply: 'Oh kamu juga mau cek daftar perlengkapan MPLS? Bagus, biar kita sama-sama siap!',
        stickerEarned: true,
        delta: { fokusBelajar: 7, percayaDiri: 4 },
      },
      help: {
        reply: 'Makasih udah bantu cek jadwalnya! Berarti aku nggak perlu panik sendirian. Ini stiker dariku!',
        stickerEarned: true,
        delta: { relasiSosial: 7, kesehatanEmosi: 5 },
      },
    },
  },
];

interface Level1Props {
  playerName: string;
  avatar: string;
  equipped: EquippedAccessories;
  accentHex: string;
  onUpdateStats: (delta: Partial<Stats>, xp: number, coins: number) => void;
  onUnlockHiddenBadge: (badgeId: string) => void;
  onCompleteLevel: () => void;
}

export const Level1SchoolGate: React.FC<Level1Props> = ({
  playerName,
  avatar,
  equipped,
  accentHex,
  onUpdateStats,
  onUnlockHiddenBadge,
  onCompleteLevel,
}) => {
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 50, y: 52 });
  const [walking, setWalking] = useState(false);
  const [activeNpc, setActiveNpc] = useState<NpcCharacter | null>(null);
  const [chatLog, setChatLog] = useState<Array<{ sender: 'npc' | 'player'; text: string }>>([]);
  const [stickers, setStickers] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const [timerExpiredInfo, setTimerExpiredInfo] = useState<boolean>(false);

  // Relaxed 2-minute timer (never punishes student)
  useEffect(() => {
    if (stickers.length >= 3) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerExpiredInfo(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stickers.length]);

  const movePlayer = (nx: number, ny: number) => {
    soundEngine.playStep();
    setWalking(true);
    setPos({
      x: Math.max(10, Math.min(90, nx)),
      y: Math.max(15, Math.min(85, ny)),
    });
    window.setTimeout(() => setWalking(false), 380);
  };

  // Keyboard arrow / WASD movement
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeNpc) return;
      if (e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        movePlayer(pos.x, pos.y - 10);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        movePlayer(pos.x, pos.y + 10);
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault();
        movePlayer(pos.x - 10, pos.y);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault();
        movePlayer(pos.x + 10, pos.y);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pos, activeNpc]);

  const openChatWithNpc = (npc: NpcCharacter) => {
    movePlayer(npc.x, npc.y + 8);
    soundEngine.playPop();
    setActiveNpc(npc);
    setChatLog([{ sender: 'npc', text: npc.greeting }]);
  };

  const handleSendCard = (cardType: 'greet' | 'ask' | 'help', cardLabel: string) => {
    if (!activeNpc) return;
    const res = activeNpc.responses[cardType];
    const alreadyGot = stickers.includes(activeNpc.id);

    setChatLog((prev) => [
      ...prev,
      { sender: 'player', text: cardLabel },
      { sender: 'npc', text: res.reply },
    ]);

    if (!alreadyGot && res.stickerEarned) {
      soundEngine.playCoin();
      setStickers((prev) => [...prev, activeNpc.id]);
      onUpdateStats(res.delta, 25, 10);
      if (activeNpc.id === 'raka' && cardType === 'help') {
        onUnlockHiddenBadge('hidden-shy-helper');
      }
    } else {
      soundEngine.playPop();
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const missionDone = stickers.length >= 3;

  return (
    <div className="space-y-4">
      <div className="nb-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold text-[var(--nb-muted)]">
            Level 1 · Gerbang Sekolah
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Misi Kenalan di Halaman Sekolah
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-[12px] border-[3px] border-[var(--nb-border)] bg-[#ffc933] text-[#1f1b4d] font-display font-extrabold text-sm tabular-nums">
            🏷️ Stiker: {stickers.length} / 3
          </div>
          <div className="px-3 py-1.5 rounded-[12px] border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] font-display font-extrabold text-sm tabular-nums">
            ⏱️ {mins}:{secs}
          </div>
        </div>
      </div>

      {timerExpiredInfo && !missionDone && (
        <div className="nb-card-sm p-3.5 bg-[#fff0c2] dark:bg-[#2f286e] text-sm font-bold">
          ⏰ Waktu santai 2 menit sudah selesai—tenang saja, tidak ada penalti! Lanjutkan menyapa
          teman sampai terkumpul 3 stiker pertemanan ya.
        </div>
      )}

      <KakBimoBubble
        mood={missionDone ? 'proud' : 'happy'}
        message={
          missionDone
            ? `Mantap, ${playerName}! Kamu sudah dapat ${stickers.length} stiker pertemanan! Kamu boleh lanjut atau kenalan dengan 1 teman lagi.`
            : 'Ketuk salah satu teman di denah sekolah (atau gerakkan avatarmu) untuk mulai menyapa!'
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Mini Schoolyard Map */}
        <div className="lg:col-span-7 nb-card p-3 sm:p-4 space-y-3">
          <div
            className="relative w-full h-[320px] sm:h-[360px] rounded-[16px] border-[3px] border-[var(--nb-border)] bg-[#e8f5e9] dark:bg-[#1a2e35] overflow-hidden cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              movePlayer(x, y);
            }}
          >
            {/* Schoolyard landmarks */}
            <div className="absolute left-3 top-2 text-xs font-extrabold opacity-75">
              🌳 Taman Sekolah
            </div>
            <div className="absolute right-3 top-2 text-xs font-extrabold opacity-75">
              📌 Papan Mading
            </div>
            <div className="absolute left-3 bottom-2 text-xs font-extrabold opacity-75">
              🥤 Kantin Sekolah
            </div>
            <div className="absolute right-3 bottom-2 text-xs font-extrabold opacity-75">
              🏫 Gerbang Kelas X
            </div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border-2 border-dashed border-[var(--nb-border)]/30 flex items-center justify-center text-xs font-bold opacity-50 pointer-events-none">
              Lapangan
            </div>

            {/* 4 NPCs */}
            {NPCS.map((npc) => {
              const befriended = stickers.includes(npc.id);
              return (
                <button
                  key={npc.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openChatWithNpc(npc);
                  }}
                  style={{ left: `${npc.x}%`, top: `${npc.y}%` }}
                  aria-label={`Sapa ${npc.name} (${npc.trait}) di ${npc.spotLabel}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group z-10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933] rounded-xl"
                >
                  <div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-[16px] border-[3px] border-[#1f1b4d] shadow-[3px_3px_0px_#1f1b4d] flex items-center justify-center text-2xl sm:text-3xl group-hover:-translate-y-1 transition-transform"
                    style={{ backgroundColor: npc.color }}
                  >
                    {npc.emoji}
                  </div>
                  <span className="px-2 py-0.5 rounded-[8px] border-2 border-[#1f1b4d] bg-[#fff6e0] text-[#1f1b4d] text-[11px] font-extrabold whitespace-nowrap">
                    {npc.name} {befriended ? '✅' : ''}
                  </span>
                </button>
              );
            })}

            {/* Moving Player Avatar */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out pointer-events-none z-20"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              aria-hidden="true"
            >
              <PlayerAvatarBadge
                avatar={avatar}
                equipped={equipped}
                accentHex={accentHex}
                size="sm"
                walking={walking}
              />
            </div>
          </div>

          {/* Touch & Keyboard D-pad */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--nb-muted)]">
            <span>Ketuk denah / tombol panah keyboard untuk berjalan.</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Jalan ke kiri"
                onClick={() => movePlayer(pos.x - 10, pos.y)}
                className="nb-btn bg-[var(--nb-surface-alt)] px-3 py-1.5 font-extrabold"
              >
                ⬅️
              </button>
              <button
                type="button"
                aria-label="Jalan ke atas"
                onClick={() => movePlayer(pos.x, pos.y - 10)}
                className="nb-btn bg-[var(--nb-surface-alt)] px-3 py-1.5 font-extrabold"
              >
                ⬆️
              </button>
              <button
                type="button"
                aria-label="Jalan ke bawah"
                onClick={() => movePlayer(pos.x, pos.y + 10)}
                className="nb-btn bg-[var(--nb-surface-alt)] px-3 py-1.5 font-extrabold"
              >
                ⬇️
              </button>
              <button
                type="button"
                aria-label="Jalan ke kanan"
                onClick={() => movePlayer(pos.x + 10, pos.y)}
                className="nb-btn bg-[var(--nb-surface-alt)] px-3 py-1.5 font-extrabold"
              >
                ➡️
              </button>
            </div>
          </div>
        </div>

        {/* Chat Style Conversation Panel */}
        <div className="lg:col-span-5 nb-card p-4 sm:p-5 flex flex-col justify-between min-h-[360px] space-y-4">
          {!activeNpc ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-8">
              <span className="text-5xl" aria-hidden="true">
                💬
              </span>
              <h2 className="font-display text-xl font-extrabold">Pilih Teman untuk Disapa</h2>
              <p className="text-sm font-semibold text-[var(--nb-muted)] max-w-xs">
                Coba dekati Raka, Sinta, Dito, atau Nadia di halaman sekolah dan pilih kartu
                ekspresi untuk mengobrol!
              </p>
              <div className="grid grid-cols-2 gap-2 w-full pt-2">
                {NPCS.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openChatWithNpc(n)}
                    className="nb-btn p-2.5 bg-[var(--nb-surface-alt)] text-sm font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>{n.emoji}</span>
                    <span>{n.name}</span>
                    {stickers.includes(n.id) && <span>✅</span>}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[var(--nb-border)]/20">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-10 h-10 rounded-[12px] border-2 border-[var(--nb-border)] flex items-center justify-center text-xl"
                      style={{ backgroundColor: activeNpc.color }}
                      aria-hidden="true"
                    >
                      {activeNpc.emoji}
                    </span>
                    <div>
                      <div className="font-display text-lg font-extrabold leading-none">
                        {activeNpc.name}
                      </div>
                      <div className="text-xs font-bold text-[var(--nb-muted)]">
                        {activeNpc.trait} · {activeNpc.spotLabel}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNpc(null)}
                    className="nb-btn px-2.5 py-1 text-xs font-extrabold bg-[var(--nb-surface-alt)]"
                  >
                    Tutup Chat
                  </button>
                </div>

                {/* Chat bubbles */}
                <div className="space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
                  {chatLog.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.sender === 'player' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] px-3.5 py-2.5 rounded-[16px] border-2 border-[var(--nb-border)] text-sm font-bold leading-snug animate-pop ${
                          msg.sender === 'player'
                            ? 'bg-[#ffc933] text-[#1f1b4d]'
                            : 'bg-[var(--nb-surface-alt)]'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expression Reply Cards */}
              <div className="space-y-2 pt-2 border-t-2 border-[var(--nb-border)]/20">
                <p className="text-xs font-extrabold text-[var(--nb-muted)]">
                  Pilih kartu ekspresi untuk membalas:
                </p>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSendCard('greet', '😊 Hai! Salam kenal ya, aku baru masuk di sini.')}
                    className="nb-choice p-2.5 bg-[#fff6e0] text-[#1f1b4d] text-left text-sm font-extrabold"
                  >
                    😊 Menyapa Hangat
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendCard('ask', '🤔 Boleh tanya nggak? Kamu paling suka kegiatan apa?')}
                    className="nb-choice p-2.5 bg-[#e0f2fe] text-[#1f1b4d] text-left text-sm font-extrabold"
                  >
                    🤔 Bertanya Penasaran
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendCard('help', '🎁 Kalau ada yang bisa aku bantu, bilang aja ya!')}
                    className="nb-choice p-2.5 bg-[#e8fbf4] text-[#1f1b4d] text-left text-sm font-extrabold"
                  >
                    🎁 Menawarkan Bantuan
                  </button>
                </div>
              </div>
            </>
          )}

          {missionDone && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playFanfare();
                onCompleteLevel();
              }}
              className="nb-btn w-full py-3 bg-[#3ec7a0] text-[#1f1b4d] font-display text-lg font-extrabold"
            >
              Selesai Kenalan & Temui Kak Bimo!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
