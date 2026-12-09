import React, { useEffect, useState } from 'react';
import { Stats } from '../../types/game';
import { soundEngine } from '../../utils/sound';
import { KakBimoBubble } from '../KakBimo';

interface ActivityBlock {
  id: string;
  emoji: string;
  label: string;
  energyDelta: number;
  idealSlots: number[];
}

const ACTIVITIES: ActivityBlock[] = [
  { id: 'school', emoji: '🏫', label: 'Sekolah & Kelas', energyDelta: -20, idealSlots: [0, 1] },
  { id: 'ekskul', emoji: '⚽', label: 'Ekskul / Olahraga', energyDelta: -10, idealSlots: [2] },
  { id: 'help', emoji: '🧹', label: 'Bantu Orang Tua', energyDelta: -5, idealSlots: [2, 3] },
  { id: 'study', emoji: '📚', label: 'Belajar & PR', energyDelta: -15, idealSlots: [3, 4] },
  { id: 'play', emoji: '🎮', label: 'Main & Santai', energyDelta: 15, idealSlots: [2, 4] },
  { id: 'sleep', emoji: '😴', label: 'Tidur Cukup (8 Jam)', energyDelta: 45, idealSlots: [5] },
];

const SLOTS = [
  { idx: 0, time: '07.00 – 12.00', label: 'Pagi' },
  { idx: 1, time: '12.00 – 15.00', label: 'Siang' },
  { idx: 2, time: '15.00 – 17.30', label: 'Sore' },
  { idx: 3, time: '18.00 – 19.30', label: 'Awal Malam' },
  { idx: 4, time: '19.30 – 21.30', label: 'Malam' },
  { idx: 5, time: '21.30 – 05.30', label: 'Tidur Malam' },
];

interface FallingDistraction {
  uid: number;
  emoji: string;
  text: string;
  x: number;
  y: number;
}

const DISTRACTION_POOL = [
  { emoji: '💬', text: 'Chat Grup Ramai!' },
  { emoji: '🎬', text: 'Video Lucu Viral' },
  { emoji: '🎮', text: 'Ajakan Mabar!' },
  { emoji: '📱', text: 'Scroll Sosmed' },
];

const GOOD_HABITS = [
  { id: 'h1', emoji: '⏱️', name: 'Aturan 5 Menit Mulai Dulu', desc: 'Mulai kerjakan 5 menit saja, rasa malas langsung mencair!' },
  { id: 'h2', emoji: '📵', name: 'Mode Jangan Ganggu', desc: 'Simpan HP di luar jangkauan saat blok belajar.' },
  { id: 'h3', emoji: '🍰', name: 'Pecah Tugas Jadi Potongan Kecil', desc: 'Tugas besar terasa ringan saat dibagi bertahap.' },
  { id: 'h4', emoji: '😴', name: 'Jaga Jam Tidur Malam', desc: 'Otak segar bikin esok hari bebas menunda.' },
];

interface Level3Props {
  onUpdateStats: (delta: Partial<Stats>, xp: number, coins: number) => void;
  onUnlockHiddenBadge: (badgeId: string) => void;
  onTriggerShake: () => void;
  onCompleteLevel: () => void;
}

export const Level3TimeTower: React.FC<Level3Props> = ({
  onUpdateStats,
  onUnlockHiddenBadge,
  onTriggerShake,
  onCompleteLevel,
}) => {
  const [phase, setPhase] = useState<'SCHEDULE' | 'DEFEND' | 'BOSS'>('SCHEDULE');

  // Phase 1: Schedule Builder
  const [slots, setSlots] = useState<Array<string | null>>([null, null, null, null, null, null]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [scheduleFeedback, setScheduleFeedback] = useState<string>('');

  const energy = Math.max(
    10,
    Math.min(
      100,
      65 +
        slots.reduce((acc, actId) => {
          const found = ACTIVITIES.find((a) => a.id === actId);
          return acc + (found ? found.energyDelta : 0);
        }, 0)
    )
  );

  const assignToSlot = (actId: string, slotIdx: number) => {
    soundEngine.playPop();
    setSlots((prev) => {
      const next = [...prev];
      const oldIdx = next.indexOf(actId);
      const occupant = next[slotIdx];
      if (oldIdx !== -1) next[oldIdx] = occupant;
      next[slotIdx] = actId;
      return next;
    });
    setPickedId(null);
    setDragId(null);
  };

  const handleFinishSchedule = () => {
    const sleepIdx = slots.indexOf('sleep');
    const studyIdx = slots.indexOf('study');
    if (sleepIdx === 5 && studyIdx !== 5) {
      soundEngine.playCoin();
      setScheduleFeedback(
        'Keren! Energimu terjaga seimbang, ada waktu main dan tidur malam tetap aman di 21.30.'
      );
      onUpdateStats({ fokusBelajar: 8, kesehatanEmosi: 6 }, 25, 10);
    } else {
      soundEngine.playPop();
      setScheduleFeedback(
        'Jadwalmu sudah tersusun! Tips Kak Bimo: taruh waktu tidur di akhir malam supaya besoknya tidak kelelahan.'
      );
      onUpdateStats({ fokusBelajar: 5, kesehatanEmosi: 3 }, 20, 8);
    }
  };

  // Phase 2: Tangkis Godaan (45 seconds)
  const [defendRunning, setDefendRunning] = useState<boolean>(false);
  const [defendTime, setDefendTime] = useState<number>(45);
  const [towerHeight, setTowerHeight] = useState<number>(1);
  const [zappedCount, setZappedCount] = useState<number>(0);
  const [distractions, setDistractions] = useState<FallingDistraction[]>([]);
  const [defendDone, setDefendDone] = useState<boolean>(false);

  useEffect(() => {
    if (phase !== 'DEFEND' || !defendRunning || defendDone) return;

    const tick = window.setInterval(() => {
      setDefendTime((prev) => {
        if (prev <= 1) {
          setDefendRunning(false);
          setDefendDone(true);
          soundEngine.playFanfare();
          onUpdateStats({ fokusBelajar: 10, percayaDiri: 5 }, 30, 15);
          return 0;
        }
        return prev - 1;
      });
      setTowerHeight((h) => Math.min(45, h + 1));

      // Move existing distractions down
      setDistractions((prev) =>
        prev
          .map((d) => ({ ...d, y: d.y + 8 }))
          .filter((d) => d.y <= 92)
      );
    }, 1000);

    const spawner = window.setInterval(() => {
      const pick = DISTRACTION_POOL[Math.floor(Math.random() * DISTRACTION_POOL.length)];
      setDistractions((prev) => [
        ...prev.slice(-4),
        {
          uid: Date.now() + Math.random(),
          emoji: pick.emoji,
          text: pick.text,
          x: 15 + Math.floor(Math.random() * 68),
          y: 8,
        },
      ]);
    }, 1700);

    return () => {
      clearInterval(tick);
      clearInterval(spawner);
    };
  }, [phase, defendRunning, defendDone]);

  const zapDistraction = (uid: number) => {
    soundEngine.playTapZap();
    setDistractions((prev) => prev.filter((d) => d.uid !== uid));
    setZappedCount((c) => c + 1);
  };

  // Spacebar support to zap oldest falling distraction
  useEffect(() => {
    if (phase !== 'DEFEND' || !defendRunning) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && distractions.length > 0) {
        e.preventDefault();
        zapDistraction(distractions[0].uid);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, defendRunning, distractions]);

  // Phase 3: Boss "Si Raja Menunda"
  const [bossHp, setBossHp] = useState<number>(3);
  const [usedHabits, setUsedHabits] = useState<string[]>([]);
  const [bossMessage, setBossMessage] = useState<string>(
    'Hooaaam... Ngapain belajar sekarang? Besok aja deh, masih lama kok!'
  );

  const handleUseHabit = (habit: typeof GOOD_HABITS[number]) => {
    if (usedHabits.includes(habit.id) || bossHp <= 0) return;
    soundEngine.playTapZap();
    onTriggerShake();
    const nextHp = Math.max(0, bossHp - 1);
    setBossHp(nextHp);
    setUsedHabits((prev) => [...prev, habit.id]);

    if (nextHp === 0) {
      soundEngine.playFanfare();
      setBossMessage('Aduh! Kebiasaan baikmu terlalu kuat... Aku pamit mundur dulu ya!');
      onUnlockHiddenBadge('hidden-slayer');
      onUpdateStats({ percayaDiri: 8, fokusBelajar: 8 }, 30, 15);
    } else {
      setBossMessage(`Gawat! "${habit.name}" bikin rencanaku menunda jadi goyah!`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="nb-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[var(--nb-muted)]">
            Level 3 · Menara Waktu
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            {phase === 'SCHEDULE'
              ? '1. Susun Harimu'
              : phase === 'DEFEND'
              ? '2. Tangkis Godaan (45 Detik)'
              : '3. Hadapi Si Raja Menunda!'}
          </h1>
        </div>

        <span className="px-3 py-1.5 rounded-[12px] border-[3px] border-[var(--nb-border)] bg-[#ffc933] text-[#1f1b4d] font-display font-extrabold text-sm">
          {phase === 'SCHEDULE' ? 'Misi 1 / 3' : phase === 'DEFEND' ? 'Misi 2 / 3' : 'Bos Akhir!'}
        </span>
      </div>

      {/* PHASE 1: SUSUN HARIMU */}
      {phase === 'SCHEDULE' && (
        <div className="space-y-4">
          <div className="nb-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl" aria-hidden="true">
                {energy >= 60 ? '⚡' : energy >= 35 ? '🙂' : '🥱'}
              </span>
              <div>
                <div className="font-display text-lg font-extrabold">
                  Meter Energi Harianmu: {energy}%
                </div>
                <p className="text-xs font-bold text-[var(--nb-muted)]">
                  {energy >= 60
                    ? 'Segar & seimbang! Belajar dan istirahat pas.'
                    : 'Jadwal agak padat—pastikan ada waktu santai dan tidur malam.'}
                </p>
              </div>
            </div>
            <div className="w-full sm:w-48 h-4 rounded-full border-[3px] border-[var(--nb-border)] bg-[var(--nb-bg)] overflow-hidden">
              <div
                className="h-full status-bar-fill rounded-full"
                style={{
                  width: `${energy}%`,
                  backgroundColor: energy >= 55 ? '#3ec7a0' : '#ff6b5b',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 nb-card p-4 space-y-2.5">
              <h2 className="font-display text-lg font-extrabold">Seret / Pilih Aktivitas</h2>
              {ACTIVITIES.map((act) => {
                const placed = slots.includes(act.id);
                const picked = pickedId === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    draggable={!scheduleFeedback}
                    onDragStart={() => setDragId(act.id)}
                    onClick={() => {
                      if (scheduleFeedback) return;
                      soundEngine.playPop();
                      setPickedId((p) => (p === act.id ? null : act.id));
                    }}
                    className={`nb-btn w-full p-3 text-left flex items-center justify-between gap-2 ${
                      picked
                        ? 'bg-[#ffc933] text-[#1f1b4d]'
                        : placed
                        ? 'bg-[var(--nb-surface-alt)] opacity-60'
                        : 'bg-[var(--nb-surface)]'
                    }`}
                  >
                    <span className="font-bold text-sm sm:text-base">
                      {act.emoji} {act.label}
                    </span>
                    <span className="text-xs font-extrabold">
                      {placed ? 'Terpasang' : picked ? 'Dipilih' : 'Pilih'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 nb-card p-4 space-y-2.5 notebook-ruled">
              <h2 className="font-display text-lg font-extrabold">Papan Jadwal Harian</h2>
              {SLOTS.map((s) => {
                const actId = slots[s.idx];
                const act = ACTIVITIES.find((a) => a.id === actId);
                return (
                  <div
                    key={s.idx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragId) assignToSlot(dragId, s.idx);
                    }}
                    className="flex flex-col sm:flex-row sm:items-center gap-2"
                  >
                    <div className="sm:w-36 shrink-0 text-xs sm:text-sm font-extrabold">
                      <div>{s.label}</div>
                      <div className="text-[var(--nb-muted)] tabular-nums">{s.time}</div>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(scheduleFeedback)}
                      onClick={() => {
                        if (pickedId) assignToSlot(pickedId, s.idx);
                        else if (actId) {
                          setSlots((prev) => {
                            const next = [...prev];
                            next[s.idx] = null;
                            return next;
                          });
                        }
                      }}
                      className={`flex-1 min-h-[48px] px-3.5 py-2 rounded-[14px] border-[3px] text-left font-bold text-sm ${
                        act
                          ? 'border-[var(--nb-border)] bg-[#9b7bff] text-[#1f1b4d]'
                          : pickedId || dragId
                          ? 'border-dashed border-[#ff6b5b] bg-[#fff0c2] dark:bg-[#2d276b]'
                          : 'border-dashed border-[var(--nb-border)] bg-[var(--nb-bg)]'
                      }`}
                    >
                      {act ? `${act.emoji} ${act.label}` : 'Ketuk / seret aktivitas ke sini'}
                    </button>
                  </div>
                );
              })}

              {!scheduleFeedback ? (
                <button
                  type="button"
                  disabled={slots.some((s) => s === null)}
                  onClick={handleFinishSchedule}
                  className="nb-btn w-full py-3 bg-[#3ec7a0] text-[#1f1b4d] font-display text-lg font-extrabold mt-2"
                >
                  Cek Energi Jadwalku!
                </button>
              ) : (
                <div className="nb-card-sm p-4 bg-[#e8fbf4] dark:bg-[#1e3d42] space-y-3 animate-pop">
                  <p className="font-bold text-sm sm:text-base">{scheduleFeedback}</p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setPhase('DEFEND');
                    }}
                    className="nb-btn w-full py-3 bg-[#ff6b5b] text-[#1f1b4d] font-display text-lg font-extrabold"
                  >
                    Lanjut ke Misi 2: Tangkis Godaan!
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: TANGKIS GODAAN (45s) */}
      {phase === 'DEFEND' && (
        <div className="space-y-4">
          <KakBimoBubble
            mood="excited"
            message="Ketuk notifikasi yang jatuh (atau tekan Spasi) agar Menara Fokusmu terus menjulang tinggi selama 45 detik!"
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-8 nb-card p-4 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between text-sm font-extrabold">
                <span className="tabular-nums">⏱️ Sisa Waktu: {defendTime} detik</span>
                <span className="tabular-nums">🛡️ Godaan Ditepis: {zappedCount}</span>
              </div>

              <div className="relative h-[280px] rounded-[16px] border-[3px] border-[var(--nb-border)] bg-[#e0f2fe] dark:bg-[#18294a] overflow-hidden">
                {!defendRunning && !defendDone && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center gap-3 bg-[#1f1b4d]/20">
                    <p className="font-display text-xl font-extrabold">
                      Siap fokus belajar 45 detik?
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setDefendRunning(true);
                      }}
                      className="nb-btn px-6 py-3 bg-[#ffc933] text-[#1f1b4d] font-display text-lg font-extrabold"
                    >
                      Mulai Fokus Sekarang!
                    </button>
                  </div>
                )}

                {distractions.map((d) => (
                  <button
                    key={d.uid}
                    type="button"
                    onClick={() => zapDistraction(d.uid)}
                    style={{ left: `${d.x}%`, top: `${d.y}%` }}
                    className="nb-btn -translate-x-1/2 px-3 py-1.5 bg-[#ff6b5b] text-[#1f1b4d] font-extrabold text-xs sm:text-sm whitespace-nowrap absolute"
                  >
                    {d.emoji} {d.text} ✕
                  </button>
                ))}

                {/* Study Desk at bottom */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full border-2 border-[var(--nb-border)] bg-[#fff6e0] text-[#1f1b4d] font-display text-xs sm:text-sm font-extrabold">
                  📚 Meja Belajar Fokus
                </div>

                {defendDone && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center gap-3 bg-[#e8fbf4]/95 dark:bg-[#1e3d42]/95 animate-pop">
                    <span className="text-4xl">🏰</span>
                    <h2 className="font-display text-2xl font-extrabold">
                      Menara Fokus Selesai Dibangun!
                    </h2>
                    <p className="text-sm font-bold">
                      Kamu berhasil menangkis {zappedCount} gangguan layar dan menjaga fokusmu!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playAlert();
                        onTriggerShake();
                        setPhase('BOSS');
                      }}
                      className="nb-btn px-6 py-3 bg-[#ff6b5b] text-[#1f1b4d] font-display text-lg font-extrabold"
                    >
                      Eh, Ada Bos Muncul! Hadapi Sekarang!
                    </button>
                  </div>
                )}
              </div>

              {defendRunning && defendTime <= 28 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setDefendRunning(false);
                      setDefendDone(true);
                      soundEngine.playFanfare();
                      onUpdateStats({ fokusBelajar: 8, percayaDiri: 4 }, 25, 12);
                    }}
                    className="text-xs font-extrabold underline text-[var(--nb-muted)]"
                  >
                    Selesaikan mode santai sekarang
                  </button>
                </div>
              )}
            </div>

            {/* Growing Focus Tower Visualizer */}
            <div className="md:col-span-4 nb-card p-4 flex flex-col justify-between items-center text-center">
              <h2 className="font-display text-lg font-extrabold">Menara Fokus</h2>
              <div className="w-28 h-52 rounded-[14px] border-[3px] border-[var(--nb-border)] bg-[var(--nb-bg)] flex flex-col justify-end p-1.5 overflow-hidden">
                <div
                  className="w-full rounded-[8px] border-2 border-[var(--nb-border)] bg-[#ffc933] transition-all duration-500 flex items-center justify-center font-display font-extrabold text-xs text-[#1f1b4d]"
                  style={{ height: `${Math.round((towerHeight / 45) * 100)}%` }}
                >
                  {towerHeight}m
                </div>
              </div>
              <p className="text-xs font-bold text-[var(--nb-muted)]">
                Bertambah tinggi tiap detik tetap fokus!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 3: BOSS SI RAJA MENUNDA */}
      {phase === 'BOSS' && (
        <div className="nb-card p-5 sm:p-7 space-y-5 animate-pop">
          <div className="nb-card-sm p-5 bg-[#fff0c2] dark:bg-[#2f286e] flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div
              className={`text-6xl leading-none transition-transform duration-300 ${
                bossHp === 0 ? 'scale-50 opacity-60' : 'animate-sway'
              }`}
              aria-hidden="true"
            >
              🦥👑
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                <h2 className="font-display text-2xl font-extrabold">Si Raja Menunda</h2>
                <span className="px-3 py-1 rounded-full border-2 border-[#1f1b4d] bg-[#ff6b5b] text-[#1f1b4d] text-xs font-extrabold tabular-nums">
                  Sisa Kekuatan Malas: {bossHp} / 3
                </span>
              </div>
              <p className="text-base font-bold">{bossMessage}</p>
            </div>
          </div>

          {bossHp > 0 ? (
            <div className="space-y-3">
              <p className="font-display text-lg font-extrabold">
                Pilih 3 kebiasaan baik untuk mengalahkan Si Raja Menunda:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GOOD_HABITS.map((h) => {
                  const used = usedHabits.includes(h.id);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      disabled={used}
                      onClick={() => handleUseHabit(h)}
                      className={`nb-choice p-4 text-left space-y-1 ${
                        used
                          ? 'bg-[#3ec7a0] text-[#1f1b4d] opacity-75'
                          : 'bg-[var(--nb-surface)] hover:bg-[#fff0c2] dark:hover:bg-[#2d276b]'
                      }`}
                    >
                      <div className="font-display text-lg font-extrabold">
                        {h.emoji} {h.name} {used ? '✓' : ''}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold opacity-85">{h.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center animate-pop">
              <p className="text-lg font-extrabold">
                🎉 Si Raja Menunda kalah oleh kebiasaan baikmu!
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playFanfare();
                  onCompleteLevel();
                }}
                className="nb-btn px-8 py-3.5 bg-[#3ec7a0] text-[#1f1b4d] font-display text-xl font-extrabold"
              >
                Lanjut ke Kak Bimo!
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
