import React, { useState } from 'react';
import { EquippedAccessories, RoadmapPlan, Stats } from '../../types/game';
import { soundEngine } from '../../utils/sound';
import { KakBimoBubble } from '../KakBimo';
import { PlayerAvatarBadge } from '../PlayerAvatarBadge';

interface BridgeNodeGroup {
  step: number;
  title: string;
  options: Array<{ id: string; emoji: string; label: string }>;
}

const BRIDGE_NODES: BridgeNodeGroup[] = [
  {
    step: 0,
    title: '1. Minat',
    options: [
      { id: 'm-seni', emoji: '🎨', label: 'Visual & Cerita' },
      { id: 'm-tech', emoji: '💻', label: 'Teknologi & Logika' },
      { id: 'm-sos', emoji: '🤝', label: 'Membantu Sesama' },
    ],
  },
  {
    step: 1,
    title: '2. Bakat',
    options: [
      { id: 'b-kreatif', emoji: '✨', label: 'Ide Kreatif' },
      { id: 'b-analis', emoji: '🔍', label: 'Pecahkan Masalah' },
      { id: 'b-kom', emoji: '🎤', label: 'Komunikasi Hangat' },
    ],
  },
  {
    step: 2,
    title: '3. Mapel Favorit',
    options: [
      { id: 'p-seni', emoji: '🖌️', label: 'Seni & Bahasa' },
      { id: 'p-mat', emoji: '📐', label: 'Matematika & Informatika' },
      { id: 'p-bio', emoji: '🧬', label: 'Biologi / Sosiologi' },
    ],
  },
  {
    step: 3,
    title: '4. Peminatan',
    options: [
      { id: 'j-desain', emoji: '🏛️', label: 'Desain / Media' },
      { id: 'j-sains', emoji: '⚙️', label: 'Sains & Teknik' },
      { id: 'j-hum', emoji: '🩺', label: 'Kesehatan / Pendidikan' },
    ],
  },
  {
    step: 4,
    title: '5. Profesi',
    options: [
      { id: 'k-des', emoji: '🎨', label: 'Desainer / Kreator' },
      { id: 'k-prog', emoji: '💻', label: 'Programmer / Engineer' },
      { id: 'k-pend', emoji: '🩺', label: 'Dokter / Guru / Konselor' },
    ],
  },
];

interface CareerPro {
  id: string;
  emoji: string;
  role: string;
  color: string;
  question: string;
  options: Array<{ text: string; reply: string }>;
}

const PROFESSIONALS: CareerPro[] = [
  {
    id: 'pro-doctor',
    emoji: '🩺',
    role: 'Dokter',
    color: '#ff6b5b',
    question: 'Halo! Jadi dokter itu seru tapi jadwalnya padat. Bagian mana yang paling bikin kamu tertarik?',
    options: [
      { text: 'Melihat pasien sembuh dan tersenyum lega lagi.', reply: 'Empati itu jantungnya profesi kesehatan! Pertahankan kepedulianmu ya.' },
      { text: 'Penasaran mempelajari cara kerja tubuh manusia.', reply: 'Rasa ingin tahu di Biologi dan ketekunan belajar adalah bekal top buatmu!' },
    ],
  },
  {
    id: 'pro-designer',
    emoji: '🎨',
    role: 'Desainer',
    color: '#ffc933',
    question: 'Hai kreator! Kalau karyamu suatu hari dikritik orang atau klien, apa yang bakal kamu lakukan?',
    options: [
      { text: 'Ambil masukan yang berguna untuk bikin versi lebih keren.', reply: 'Mental bertumbuh kayak gini yang bikin desainer cepat naik level!' },
      { text: 'Tanya bagian mana yang ingin mereka tonjolkan agar nyambung.', reply: 'Komunikasi dua arah itu kunci desain yang tepat guna!' },
    ],
  },
  {
    id: 'pro-prog',
    emoji: '💻',
    role: 'Programmer',
    color: '#5aa9ff',
    question: 'Yo! Dunia coding penuh error dan teka-teki. Gimana reaksimu kalau kode nggak jalan pertama kali?',
    options: [
      { text: 'Istirahat 5 menit, lalu cek baris demi baris pelan-pelan.', reply: 'Mantap! Programmer hebat itu bukan yang nggak pernah error, tapi yang sabar mencari akar masalahnya.' },
      { text: 'Cari referensi atau diskusi bareng teman satu tim.', reply: 'Kolaborasi di dunia teknologi itu super penting, nggak semuanya harus dipikir sendirian.' },
    ],
  },
  {
    id: 'pro-teacher',
    emoji: '🍎',
    role: 'Guru',
    color: '#3ec7a0',
    question: 'Selamat datang! Menurutmu, guru yang paling kamu ingat di sekolah itu guru yang seperti apa?',
    options: [
      { text: 'Yang sabar menjelaskan sampai murid paham dan nyaman bertanya.', reply: 'Kesabaran dan kemampuan mendengar adalah kekuatan terbesar seorang pendidik!' },
      { text: 'Yang bikin suasana kelas hidup dan kreatif.', reply: 'Kreativitas bikin belajar terasa kayak petualangan seru!' },
    ],
  },
  {
    id: 'pro-biz',
    emoji: '🚀',
    role: 'Wirausaha',
    color: '#9b7bff',
    question: 'Halo calon perintis! Usaha pertama kadang sepi pembeli dulu. Apa langkahmu kalau menghadapi itu?',
    options: [
      { text: 'Tanya pendapat pembeli dan coba perbaiki produknya.', reply: 'Cepat mendengar pasar adalah rahasia wirausaha tangguh!' },
      { text: 'Coba cara promosi baru yang lebih dekat dengan kebutuhan orang.', reply: 'Inovasi dan keberanian mencoba lagi itu modal utama!' },
    ],
  },
];

interface Level5Props {
  playerName: string;
  avatar: string;
  equipped: EquippedAccessories;
  accentHex: string;
  roadmap: RoadmapPlan;
  onUpdateRoadmap: (next: RoadmapPlan) => void;
  onUpdateStats: (delta: Partial<Stats>, xp: number, coins: number) => void;
  onCompleteLevel: () => void;
}

export const Level5FuturePeak: React.FC<Level5Props> = ({
  playerName,
  avatar,
  equipped,
  accentHex,
  roadmap,
  onUpdateRoadmap,
  onUpdateStats,
  onCompleteLevel,
}) => {
  const [stage, setStage] = useState<'BRIDGE' | 'INTERVIEW' | 'ROADMAP'>('BRIDGE');

  // Stage 1: Bridge connections
  const [selectedNodes, setSelectedNodes] = useState<Array<{ id: string; label: string; emoji: string } | null>>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [connectedCount, setConnectedCount] = useState<number>(0); // 0..5
  const [crossedBridge, setCrossedBridge] = useState<boolean>(false);

  const handleSelectBridgeNode = (step: number, opt: { id: string; emoji: string; label: string }) => {
    soundEngine.playPop();
    setSelectedNodes((prev) => {
      const next = [...prev];
      next[step] = opt;
      return next;
    });
    if (step === connectedCount) {
      soundEngine.playCoin();
      setConnectedCount((c) => Math.min(5, c + 1));
    }
  };

  const bridgeReady = selectedNodes.every((n) => n !== null);

  const handleCrossBridge = () => {
    if (!bridgeReady) return;
    soundEngine.playStep();
    setCrossedBridge(true);
    const minat = selectedNodes[0]?.label || 'minatmu';
    const mapel = selectedNodes[2]?.label || 'mata pelajaran pilihan';
    const profesi = selectedNodes[4]?.label || 'profesi impian';
    onUpdateRoadmap({
      kelas10: `Eksplorasi ${minat} lewat ekskul & aktif belajar ${mapel}.`,
      kelas11: `Memilih peminatan pendukung ${mapel} dan membuat 1 proyek portofolio.`,
      kelas12: `Memantapkan rencana kuliah/karier menuju jalur ${profesi} bersama Guru BK & orang tua.`,
    });
    onUpdateStats({ percayaDiri: 8, fokusBelajar: 6 }, 25, 12);
    window.setTimeout(() => {
      soundEngine.playFanfare();
      setStage('INTERVIEW');
    }, 950);
  };

  // Stage 2: Wawancara Profesi
  const [activePro, setActivePro] = useState<CareerPro>(PROFESSIONALS[0]);
  const [interviewedIds, setInterviewedIds] = useState<string[]>([]);
  const [proReply, setProReply] = useState<string>('');

  const handleAnswerPro = (reply: string) => {
    soundEngine.playCoin();
    setProReply(reply);
    if (!interviewedIds.includes(activePro.id)) {
      setInterviewedIds((prev) => [...prev, activePro.id]);
      onUpdateStats({ percayaDiri: 5, relasiSosial: 4 }, 15, 8);
    }
  };

  return (
    <div className="space-y-4">
      <div className="nb-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[var(--nb-muted)]">
            Level 5 · Puncak Masa Depan
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            {stage === 'BRIDGE'
              ? '1. Bangun Jembatan Masa Depan'
              : stage === 'INTERVIEW'
              ? '2. Wawancara Profesi Seru'
              : '3. Peta Jalan 3 Tahun SMA'}
          </h1>
        </div>
        <span className="px-3 py-1.5 rounded-[12px] border-[3px] border-[var(--nb-border)] bg-[#5aa9ff] text-[#1f1b4d] font-display font-extrabold text-sm">
          {stage === 'BRIDGE' ? 'Tahap 1 / 3' : stage === 'INTERVIEW' ? 'Tahap 2 / 3' : 'Tahap 3 / 3'}
        </span>
      </div>

      {/* STAGE 1: BUILD THE BRIDGE */}
      {stage === 'BRIDGE' && (
        <div className="space-y-4">
          <KakBimoBubble
            mood="excited"
            message="Sambungkan satu pilihan dari tiap tiang (Minat → Bakat → Mapel → Peminatan → Profesi) secara berurutan agar jembatanmu tersambung!"
          />

          {/* Bridge Visual SVG */}
          <div className="nb-card p-4 space-y-4">
            <div className="relative h-28 rounded-[16px] border-[3px] border-[var(--nb-border)] bg-[#e0f2fe] dark:bg-[#192b49] overflow-hidden flex items-center px-4">
              {/* Connecting beam segments */}
              <div className="w-full flex items-center justify-between gap-1 relative z-10">
                {BRIDGE_NODES.map((group, idx) => {
                  const chosen = selectedNodes[idx];
                  return (
                    <div key={group.step} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-[3px] border-[#1f1b4d] flex items-center justify-center text-lg sm:text-xl transition-transform ${
                          chosen ? 'bg-[#ffc933] scale-105' : 'bg-white/70 dark:bg-slate-700'
                        }`}
                      >
                        {chosen ? chosen.emoji : idx + 1}
                      </div>
                      <span className="text-[10px] sm:text-xs font-extrabold text-center truncate max-w-[70px]">
                        {chosen ? chosen.label : group.title.split(' ')[1]}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Crossing Player Avatar */}
              <div
                className="absolute top-3 transition-all duration-700 ease-in-out z-20 pointer-events-none"
                style={{ left: crossedBridge ? '86%' : '4%' }}
                aria-hidden="true"
              >
                <PlayerAvatarBadge
                  avatar={avatar}
                  equipped={equipped}
                  accentHex={accentHex}
                  size="sm"
                  walking={crossedBridge}
                />
              </div>
            </div>

            {/* 5 Node Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {BRIDGE_NODES.map((group) => {
                const unlockedStep = group.step <= connectedCount;
                const chosen = selectedNodes[group.step];
                return (
                  <div
                    key={group.step}
                    className={`nb-card-sm p-3 space-y-2 ${!unlockedStep ? 'opacity-55' : ''}`}
                  >
                    <h2 className="font-display text-sm font-extrabold">{group.title}</h2>
                    <div className="space-y-1.5">
                      {group.options.map((opt) => {
                        const isPicked = chosen?.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={!unlockedStep || crossedBridge}
                            onClick={() => handleSelectBridgeNode(group.step, opt)}
                            className={`nb-btn w-full p-2 text-left text-xs font-extrabold flex items-center gap-1.5 ${
                              isPicked
                                ? 'bg-[#3ec7a0] text-[#1f1b4d]'
                                : 'bg-[var(--nb-surface)]'
                            }`}
                          >
                            <span>{opt.emoji}</span>
                            <span className="leading-tight">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {bridgeReady && !crossedBridge && (
              <button
                type="button"
                onClick={handleCrossBridge}
                className="nb-btn w-full py-3.5 bg-[#ff6b5b] text-[#1f1b4d] font-display text-xl font-extrabold animate-pop"
              >
                🚶 Seberangi Jembatan Masa Depan!
              </button>
            )}
          </div>
        </div>
      )}

      {/* STAGE 2: WAWANCARA PROFESI */}
      {stage === 'INTERVIEW' && (
        <div className="space-y-4">
          <KakBimoBubble
            mood="happy"
            message="Coba ngobrol dengan minimal 1 tokoh profesi di bawah ini! Ini bukan ujian, melainkan obrolan seru mengenal dunia kerja."
          />

          <div className="flex flex-wrap gap-2">
            {PROFESSIONALS.map((pro) => {
              const active = activePro.id === pro.id;
              const done = interviewedIds.includes(pro.id);
              return (
                <button
                  key={pro.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActivePro(pro);
                    setProReply('');
                  }}
                  className={`nb-btn px-3.5 py-2 text-sm font-extrabold text-[#1f1b4d] flex items-center gap-1.5 ${
                    active ? 'ring-4 ring-[#1f1b4d] dark:ring-[#fff6e0]' : ''
                  }`}
                  style={{ backgroundColor: pro.color }}
                >
                  <span>{pro.emoji}</span>
                  <span>{pro.role}</span>
                  {done && <span>✅</span>}
                </button>
              );
            })}
          </div>

          <div className="nb-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div
                className="w-16 h-16 rounded-[18px] border-[3px] border-[var(--nb-border)] flex items-center justify-center text-4xl shrink-0"
                style={{ backgroundColor: activePro.color }}
              >
                {activePro.emoji}
              </div>
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-[var(--nb-muted)]">
                  Wawancara Santai · {activePro.role}
                </span>
                <p className="text-base sm:text-lg font-bold leading-relaxed">
                  &ldquo;{activePro.question}&rdquo;
                </p>
              </div>
            </div>

            {!proReply ? (
              <div className="space-y-2.5">
                {activePro.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswerPro(opt.reply)}
                    className="nb-choice w-full text-left p-3.5 bg-[var(--nb-surface-alt)] font-bold text-sm sm:text-base"
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            ) : (
              <div className="nb-card-sm p-4 bg-[#e8fbf4] dark:bg-[#1e3d42] space-y-3 animate-pop">
                <p className="font-bold text-base">
                  {activePro.emoji} <strong>Kata {activePro.role}:</strong> &ldquo;{proReply}&rdquo;
                </p>
                {interviewedIds.length >= 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setStage('ROADMAP');
                    }}
                    className="nb-btn w-full py-3 bg-[#ffc933] text-[#1f1b4d] font-display text-lg font-extrabold"
                  >
                    Susun Peta Jalan 3 Tahunku!
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAGE 3: EDITABLE 3-YEAR ROADMAP */}
      {stage === 'ROADMAP' && (
        <div className="nb-card p-5 sm:p-7 space-y-5 notebook-ruled animate-pop">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              🗺️ Peta Jalan 3 Tahun {playerName}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[var(--nb-muted)]">
              Rencana ini otomatis dibuat dari jembatanmu—dan boleh banget kamu edit sesuai target
              pribadimu!
            </p>
          </div>

          <div className="space-y-3">
            {[
              { key: 'kelas10' as const, label: '🌱 Kelas X (Tahun Pertama)', color: '#ff6b5b' },
              { key: 'kelas11' as const, label: '🚀 Kelas XI (Tahun Kedua)', color: '#ffc933' },
              { key: 'kelas12' as const, label: '🎓 Kelas XII (Tahun Ketiga)', color: '#3ec7a0' },
            ].map((yr) => (
              <div key={yr.key} className="nb-card-sm p-4 space-y-2">
                <label
                  htmlFor={`roadmap-${yr.key}`}
                  className="inline-block px-3 py-0.5 rounded-full border-2 border-[#1f1b4d] text-[#1f1b4d] font-display text-sm font-extrabold"
                  style={{ backgroundColor: yr.color }}
                >
                  {yr.label}
                </label>
                <textarea
                  id={`roadmap-${yr.key}`}
                  rows={2}
                  value={roadmap[yr.key]}
                  onChange={(e) => onUpdateRoadmap({ ...roadmap, [yr.key]: e.target.value })}
                  className="w-full p-2.5 text-sm sm:text-base font-bold rounded-[12px] border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-ink)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playFanfare();
              onCompleteLevel();
            }}
            className="nb-btn w-full py-3.5 bg-[#3ec7a0] text-[#1f1b4d] font-display text-xl font-extrabold"
          >
            Simpan Peta Jalan & Temui Kak Bimo!
          </button>
        </div>
      )}
    </div>
  );
};
