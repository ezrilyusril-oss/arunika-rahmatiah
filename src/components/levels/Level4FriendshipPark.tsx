import React, { useEffect, useState } from 'react';
import { Stats } from '../../types/game';
import { soundEngine } from '../../utils/sound';
import { KakBimoBubble } from '../KakBimo';

interface EmotionCase {
  id: string;
  npcName: string;
  npcEmoji: string;
  situation: string;
  correctEmotion: string;
  emotionOptions: Array<{ id: string; emoji: string; label: string }>;
  helpOptions: Array<{ label: string; feedback: string; delta: Partial<Stats> }>;
}

const DETECTIVE_CASES: EmotionCase[] = [
  {
    id: 'case-1',
    npcName: 'Nadia',
    npcEmoji: '📝',
    situation:
      'Nadia menunduk memegangi kertas tugas kelompok yang baru saja dikritik keras di depan kelas. Bahunya sedikit tegang dan ia diam saja.',
    correctEmotion: 'malu-kecewa',
    emotionOptions: [
      { id: 'malu-kecewa', emoji: '😔', label: 'Malu & Kecewa' },
      { id: 'senang', emoji: '🥳', label: 'Sangat Senang' },
      { id: 'bosan', emoji: '🥱', label: 'Bosan' },
    ],
    helpOptions: [
      {
        label: 'Duduk di dekatnya dan bilang, "Tadi usahamu udah keren kok, yuk kita perbaiki bareng."',
        feedback: 'Empati hangat membuat Nadia tidak merasa sendirian menghadapi kritik.',
        delta: { relasiSosial: 6, kesehatanEmosi: 5 },
      },
      {
        label: 'Biarkan dia menenangkan diri sebentar, lalu kirim pesan singkat memberi semangat.',
        feedback: 'Memberi ruang aman sekaligus dukungan pribadi sangat menghargai batas kenyamanannya.',
        delta: { kesehatanEmosi: 6, relasiSosial: 4 },
      },
    ],
  },
  {
    id: 'case-2',
    npcName: 'Raka',
    npcEmoji: '🐢',
    situation:
      'Sebelum maju presentasi, Raka terus meremas ujung buku catatannya dan napasnya tampak cepat.',
    correctEmotion: 'cemas',
    emotionOptions: [
      { id: 'cemas', emoji: '😰', label: 'Cemas & Gugup' },
      { id: 'marah', emoji: '😡', label: 'Marah Besar' },
      { id: 'bangga', emoji: '😎', label: 'Percaya Diri' },
    ],
    helpOptions: [
      {
        label: 'Ajak Raka tarik napas bareng dan yakinkan ia bahwa kamu akan menyimak dari bangku depan.',
        feedback: 'Tahu ada teman yang mendukung di ruangan langsung menurunkan rasa gugup Raka!',
        delta: { relasiSosial: 6, percayaDiri: 4 },
      },
      {
        label: 'Bantu pegangkan poin catatan intinya supaya ia lebih tenang saat berbicara.',
        feedback: 'Bantuan praktis saat teman cemas bikin beban pikirannya jauh lebih ringan.',
        delta: { relasiSosial: 5, fokusBelajar: 4 },
      },
    ],
  },
];

interface ChatMsg {
  sender: string;
  emoji: string;
  text: string;
  isPlayer?: boolean;
}

const INITIAL_GROUP_CHAT: ChatMsg[] = [
  { sender: 'Sinta', emoji: '🌻', text: 'Eh besok jadi bawa alat gambar buat tugas seni ya!' },
  { sender: 'Dito', emoji: '😜', text: 'Hahaha lihat deh gambarnya Raka tadi, kok kayak coretan TK sih 😂😂' },
  { sender: 'Raka', emoji: '🐢', text: '... (hanya membaca pesan)' },
];

interface Level4Props {
  playerName: string;
  onUpdateStats: (delta: Partial<Stats>, xp: number, coins: number) => void;
  onUnlockHiddenBadge: (badgeId: string) => void;
  onCompleteLevel: () => void;
}

export const Level4FriendshipPark: React.FC<Level4Props> = ({
  playerName,
  onUpdateStats,
  onUnlockHiddenBadge,
  onCompleteLevel,
}) => {
  const [stage, setStage] = useState<'DETECTIVE' | 'CHAT' | 'BREATHE'>('DETECTIVE');

  // Mini-game A: Detektif Perasaan
  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [guessedEmotion, setGuessedEmotion] = useState<string | null>(null);
  const [detectiveHint, setDetectiveHint] = useState<string>('');
  const [caseFeedback, setCaseFeedback] = useState<string>('');

  const activeCase = DETECTIVE_CASES[caseIdx];

  // Mini-game B: Grup Chat Kelas
  const [messages, setMessages] = useState<ChatMsg[]>(INITIAL_GROUP_CHAT);
  const [chatBranchDone, setChatBranchDone] = useState<boolean>(false);
  const [chatReflection, setChatReflection] = useState<string>('');

  const handleGroupChatChoice = (
    choiceType: 'gentle' | 'sticker' | 'private'
  ) => {
    if (chatBranchDone) return;
    soundEngine.playPop();

    if (choiceType === 'gentle') {
      setMessages((prev) => [
        ...prev,
        {
          sender: playerName,
          emoji: '💬',
          text: 'Eh Dito, gaya gambar orang beda-beda lho. Menurutku gambarnya Raka unik dan niat banget!',
          isPlayer: true,
        },
        { sender: 'Sinta', emoji: '🌻', text: 'Setuju! Aku malah suka detail karakternya Raka.' },
        { sender: 'Dito', emoji: '😜', text: 'Oh iya deh, maaf ya Rak, tadi cuma kelepasan bercanda 🙏' },
        { sender: 'Raka', emoji: '🐢', text: 'Makasih banyak teman-teman... aku jadi semangat gambar lagi 😊' },
      ]);
      setChatReflection(
        'Balasan asertif tanpa memaki berhasil menghentikan ejekan sekaligus membuat Dito sadar kesalahannya.'
      );
      onUpdateStats({ percayaDiri: 8, relasiSosial: 8, kesehatanEmosi: 6 }, 25, 12);
    } else if (choiceType === 'sticker') {
      setMessages((prev) => [
        ...prev,
        {
          sender: playerName,
          emoji: '💖',
          text: '[Stiker: Semangat Berkarya, Semua Proses Itu Keren! ✨]',
          isPlayer: true,
        },
        { sender: 'Nadia', emoji: '📝', text: 'Yuk fokus share info alat gambar besok biar tugas kita rapi semua!' },
        { sender: 'Raka', emoji: '🐢', text: 'Hehe makasih stikernya, bikin adem banget!' },
      ]);
      setChatReflection(
        'Mengalihkan suasana grup chat dengan stiker positif membantu meredam candaan menyakitkan tanpa drama.'
      );
      onUpdateStats({ kesehatanEmosi: 7, relasiSosial: 7 }, 25, 10);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          sender: playerName,
          emoji: '📩',
          text: '(Mengirim chat pribadi ke Raka): "Hai Raka, jangan dimasukin hati ya. Gambarmu keren kok!"',
          isPlayer: true,
        },
        { sender: 'Raka (DM)', emoji: '🐢', text: 'Makasih udah ngechat pribadi... jujur tadi aku sempat sedih banget.' },
      ]);
      setChatReflection(
        'Meski belum menegur di grup, dukungan pribadi sangat menguatkan teman yang terluka. Jika berulang, ajak Guru BK membantu ya.'
      );
      onUnlockHiddenBadge('hidden-shy-helper');
      onUpdateStats({ kesehatanEmosi: 6, relasiSosial: 6 }, 25, 10);
    }
    setChatBranchDone(true);
  };

  // Mini-game C: Napas Tenang 4-4-6
  const [breatheRunning, setBreatheRunning] = useState<boolean>(false);
  const [ambientMusicOn, setAmbientMusicOn] = useState<boolean>(false);
  const [cycleSec, setCycleSec] = useState<number>(0); // 0..13 (4 tarik + 4 tahan + 6 hembus = 14s)
  const [completedCycles, setCompletedCycles] = useState<number>(0);

  useEffect(() => {
    if (stage !== 'BREATHE' || !breatheRunning) {
      soundEngine.stopCalmMusic();
      return;
    }
    if (ambientMusicOn) {
      soundEngine.startCalmMusic();
    } else {
      soundEngine.stopCalmMusic();
    }

    const timer = window.setInterval(() => {
      setCycleSec((prev) => {
        const next = prev + 1;
        if (next >= 14) {
          setCompletedCycles((c) => {
            const total = c + 1;
            if (total === 1) {
              soundEngine.playCoin();
              onUnlockHiddenBadge('hidden-calm-storm');
              onUpdateStats({ kesehatanEmosi: 10, percayaDiri: 4 }, 25, 15);
            }
            return total;
          });
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      soundEngine.stopCalmMusic();
    };
  }, [stage, breatheRunning, ambientMusicOn]);

  const breathePhase =
    cycleSec < 4
      ? { label: 'Tarik Napas Pelan', count: 4 - cycleSec, scale: 1.32, color: '#5aa9ff' }
      : cycleSec < 8
      ? { label: 'Tahan Sebentar', count: 8 - cycleSec, scale: 1.32, color: '#ffc933' }
      : { label: 'Hembuskan Perlahan', count: 14 - cycleSec, scale: 0.92, color: '#3ec7a0' };

  return (
    <div className="space-y-4">
      <div className="nb-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[var(--nb-muted)]">
            Level 4 · Taman Pertemanan
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            {stage === 'DETECTIVE'
              ? '1. Detektif Perasaan'
              : stage === 'CHAT'
              ? '2. Simulasi Grup Chat Kelas'
              : '3. Napas Tenang (4-4-6)'}
          </h1>
        </div>

        <span className="px-3 py-1.5 rounded-[12px] border-[3px] border-[var(--nb-border)] bg-[#3ec7a0] text-[#1f1b4d] font-display font-extrabold text-sm">
          {stage === 'DETECTIVE' ? 'Misi 1 / 3' : stage === 'CHAT' ? 'Misi 2 / 3' : 'Misi 3 / 3'}
        </span>
      </div>

      {/* STAGE 1: DETEKTIF PERASAAN */}
      {stage === 'DETECTIVE' && activeCase && (
        <div className="space-y-4">
          <KakBimoBubble
            mood="thinking"
            message={`Kasus ${caseIdx + 1} dari ${DETECTIVE_CASES.length}: Amati situasi ${activeCase.npcName}, tebak perasaannya, lalu pilih cara menolong!`}
          />

          <div className="nb-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-[18px] border-[3px] border-[var(--nb-border)] bg-[#fff0c2] flex items-center justify-center text-4xl shrink-0">
                {activeCase.npcEmoji}
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-xl font-extrabold">{activeCase.npcName}</h2>
                <p className="text-base font-bold leading-relaxed">{activeCase.situation}</p>
              </div>
            </div>

            {guessedEmotion !== activeCase.correctEmotion ? (
              <div className="space-y-2.5">
                <p className="font-display text-base font-extrabold">
                  Kira-kira emosi apa yang sedang dirasakan {activeCase.npcName}?
                </p>
                {detectiveHint && (
                  <p className="text-sm font-extrabold text-[#c92a2a] dark:text-[#ffb4ab]">
                    {detectiveHint}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {activeCase.emotionOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (opt.id === activeCase.correctEmotion) {
                          soundEngine.playCoin();
                          setGuessedEmotion(opt.id);
                          setDetectiveHint('');
                        } else {
                          soundEngine.playPop();
                          setDetectiveHint('Coba perhatikan lagi ekspresi dan bahasa tubuhnya ya!');
                        }
                      }}
                      className="nb-btn p-3.5 bg-[var(--nb-surface-alt)] flex items-center justify-center gap-2 font-display font-extrabold"
                    >
                      <span className="text-2xl">{opt.emoji}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : !caseFeedback ? (
              <div className="space-y-2.5 animate-pop">
                <p className="font-display text-base font-extrabold text-[#167a5c] dark:text-[#5eead4]">
                  Tepat! Sekarang pilih cara paling hangat untuk menolong {activeCase.npcName}:
                </p>
                <div className="space-y-2.5">
                  {activeCase.helpOptions.map((h, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        setCaseFeedback(h.feedback);
                        onUpdateStats(h.delta, 15, 8);
                      }}
                      className="nb-choice w-full text-left p-4 bg-[var(--nb-surface-alt)] font-bold text-sm sm:text-base hover:bg-[#e8fbf4] dark:hover:bg-[#1e3d42]"
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="nb-card-sm p-4 bg-[#e8fbf4] dark:bg-[#1e3d42] space-y-3 animate-pop">
                <p className="font-bold text-base">💡 {caseFeedback}</p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    if (caseIdx + 1 < DETECTIVE_CASES.length) {
                      setCaseIdx((i) => i + 1);
                      setGuessedEmotion(null);
                      setCaseFeedback('');
                    } else {
                      setStage('CHAT');
                    }
                  }}
                  className="nb-btn px-6 py-2.5 bg-[#ffc933] text-[#1f1b4d] font-display text-lg font-extrabold"
                >
                  {caseIdx + 1 < DETECTIVE_CASES.length ? 'Kasus Berikutnya' : 'Lanjut ke Grup Chat Kelas'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAGE 2: GRUP CHAT KELAS */}
      {stage === 'CHAT' && (
        <div className="space-y-4">
          <KakBimoBubble
            mood="thinking"
            message="Wah, di grup chat kelas ada candaan yang bikin Raka diam seribu bahasa. Pilih responsmu dan lihat reaksi teman-teman!"
          />

          <div className="nb-card p-4 sm:p-6 max-w-2xl mx-auto space-y-4">
            <div className="px-4 py-2 rounded-[14px] border-2 border-[var(--nb-border)] bg-[#5aa9ff] text-[#1f1b4d] font-display font-extrabold flex items-center justify-between">
              <span>📱 Grup Kelas X-A</span>
              <span className="text-xs">4 Anggota Aktif</span>
            </div>

            <div className="space-y-2.5 max-h-[280px] overflow-y-auto p-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${m.isPlayer ? 'items-end' : 'items-start'} animate-pop`}
                >
                  <span className="text-[11px] font-extrabold text-[var(--nb-muted)] mb-0.5">
                    {m.emoji} {m.sender}
                  </span>
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-[16px] border-2 border-[var(--nb-border)] text-sm font-bold ${
                      m.isPlayer ? 'bg-[#ffc933] text-[#1f1b4d]' : 'bg-[var(--nb-surface-alt)]'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {!chatBranchDone ? (
              <div className="space-y-2 pt-2 border-t-2 border-[var(--nb-border)]/20">
                <p className="text-xs font-extrabold text-[var(--nb-muted)]">
                  Pilih balasan atau stiker dukunganmu:
                </p>
                <button
                  type="button"
                  onClick={() => handleGroupChatChoice('gentle')}
                  className="nb-choice w-full text-left p-3 bg-[#e8fbf4] text-[#1f1b4d] text-sm font-extrabold"
                >
                  💬 Bela dengan tenang di grup: &quot;Gaya gambar orang beda-beda, punyanya Raka unik kok!&quot;
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupChatChoice('sticker')}
                  className="nb-choice w-full text-left p-3 bg-[#fff6e0] text-[#1f1b4d] text-sm font-extrabold"
                >
                  ✨ Kirim stiker semangat & alihkan topik agar ejekan berhenti
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupChatChoice('private')}
                  className="nb-choice w-full text-left p-3 bg-[#e0f2fe] text-[#1f1b4d] text-sm font-extrabold"
                >
                  📩 Kirim pesan pribadi (DM) ke Raka untuk menguatkannya
                </button>
              </div>
            ) : (
              <div className="nb-card-sm p-4 bg-[#e8fbf4] dark:bg-[#1e3d42] space-y-3 animate-pop">
                <p className="font-bold text-sm sm:text-base">💡 {chatReflection}</p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setStage('BREATHE');
                  }}
                  className="nb-btn w-full py-3 bg-[#9b7bff] text-[#1f1b4d] font-display text-lg font-extrabold"
                >
                  Lanjut ke Latihan Napas Tenang (4-4-6)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAGE 3: NAPAS TENANG 4-4-6 */}
      {stage === 'BREATHE' && (
        <div className="nb-card p-6 sm:p-8 max-w-xl mx-auto text-center space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              Lingkaran Napas Tenang
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[var(--nb-muted)]">
              Ikuti ritme 4 detik tarik napas, 4 detik tahan, dan 6 detik hembuskan untuk meredakan
              emosi.
            </p>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setAmbientMusicOn((m) => !m)}
              className={`nb-btn px-4 py-2 text-xs sm:text-sm font-extrabold text-[#1f1b4d] ${
                ambientMusicOn ? 'bg-[#3ec7a0]' : 'bg-[#fff6e0]'
              }`}
            >
              {ambientMusicOn ? '🎵 Musik Lembut: Menyala' : '🎵 Putar Musik Lembut (Opsional)'}
            </button>
          </div>

          {/* Animated 4-4-6 Circle */}
          <div className="py-6 flex items-center justify-center">
            <div
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border-[4px] border-[var(--nb-border)] flex flex-col items-center justify-center transition-all duration-1000 ease-in-out shadow-[6px_6px_0px_var(--nb-shadow)] text-[#1f1b4d]"
              style={{
                backgroundColor: breatheRunning ? breathePhase.color : '#ffc933',
                transform: breatheRunning ? `scale(${breathePhase.scale})` : 'scale(1)',
              }}
            >
              {breatheRunning ? (
                <>
                  <span className="font-display text-4xl font-extrabold tabular-nums">
                    {breathePhase.count}
                  </span>
                  <span className="font-display text-base sm:text-lg font-extrabold px-3">
                    {breathePhase.label}
                  </span>
                </>
              ) : (
                <span className="font-display text-xl font-extrabold px-4">
                  Siap Bernapas Tenang?
                </span>
              )}
            </div>
          </div>

          <p className="text-sm font-extrabold text-[var(--nb-muted)] tabular-nums">
            Siklus Selesai: {completedCycles} kali
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setBreatheRunning((r) => !r);
              }}
              className="nb-btn px-6 py-3 bg-[#5aa9ff] text-[#1f1b4d] font-display text-lg font-extrabold"
            >
              {breatheRunning ? 'Jeda Napas' : 'Mulai Panduan Napas'}
            </button>

            <button
              type="button"
              onClick={() => {
                setBreatheRunning(false);
                soundEngine.stopCalmMusic();
                if (completedCycles === 0) {
                  onUpdateStats({ kesehatanEmosi: 6, relasiSosial: 4 }, 20, 10);
                }
                soundEngine.playFanfare();
                onCompleteLevel();
              }}
              className="nb-btn px-6 py-3 bg-[#3ec7a0] text-[#1f1b4d] font-display text-lg font-extrabold"
            >
              {completedCycles >= 1 ? 'Selesai & Temui Kak Bimo!' : 'Lanjut ke Kak Bimo'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
