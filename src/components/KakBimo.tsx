import React, { useState } from 'react';
import { BimoMood, JournalEntry, LevelZoneInfo } from '../types/game';
import { soundEngine } from '../utils/sound';

export const KakBimoPortrait: React.FC<{ mood?: BimoMood; className?: string }> = ({
  mood = 'happy',
  className = 'w-24 h-24',
}) => {
  const bgMap: Record<BimoMood, string> = {
    happy: '#5aa9ff',
    excited: '#ffc933',
    thinking: '#9b7bff',
    proud: '#3ec7a0',
    calm: '#a8e6cf',
  };

  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="64" cy="64" r="56" fill={bgMap[mood]} stroke="#1f1b4d" strokeWidth="6" />
      <path
        d="M28 108 C34 86, 94 86, 100 108"
        fill="#ff6b5b"
        stroke="#1f1b4d"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="64" cy="55" r="24" fill="#ffd9b3" stroke="#1f1b4d" strokeWidth="5" />
      <path d="M40 48 C42 27, 86 27, 88 48 C79 39, 49 39, 40 48 Z" fill="#1f1b4d" />

      {/* Glasses */}
      <rect
        x="45"
        y="48"
        width="16"
        height="12"
        rx="4"
        fill="#fff6e0"
        fillOpacity="0.65"
        stroke="#1f1b4d"
        strokeWidth="3.5"
      />
      <rect
        x="67"
        y="48"
        width="16"
        height="12"
        rx="4"
        fill="#fff6e0"
        fillOpacity="0.65"
        stroke="#1f1b4d"
        strokeWidth="3.5"
      />
      <line x1="61" y1="54" x2="67" y2="54" stroke="#1f1b4d" strokeWidth="3.5" />

      {/* Eyes based on mood */}
      {mood === 'excited' || mood === 'proud' ? (
        <>
          <path d="M49 55 Q53 50 57 55" stroke="#1f1b4d" strokeWidth="3" strokeLinecap="round" />
          <path d="M71 55 Q75 50 79 55" stroke="#1f1b4d" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === 'calm' ? (
        <>
          <path d="M49 54 Q53 58 57 54" stroke="#1f1b4d" strokeWidth="3" strokeLinecap="round" />
          <path d="M71 54 Q75 58 79 54" stroke="#1f1b4d" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="53" cy="54" r="2.5" fill="#1f1b4d" />
          <circle cx="75" cy="54" r="2.5" fill="#1f1b4d" />
        </>
      )}

      {/* Mouth based on mood */}
      {mood === 'thinking' ? (
        <line
          x1="57"
          y1="68"
          x2="70"
          y2="66"
          stroke="#1f1b4d"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ) : mood === 'excited' || mood === 'proud' ? (
        <path
          d="M54 65 Q64 76 74 65 Z"
          fill="#ffffff"
          stroke="#1f1b4d"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M56 66 Q64 73 72 66"
          stroke="#1f1b4d"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {/* Cute sparkle when proud */}
      {mood === 'proud' && (
        <path
          d="M104 26 L107 33 L114 36 L107 39 L104 46 L101 39 L94 36 L101 33 Z"
          fill="#ffc933"
          stroke="#1f1b4d"
          strokeWidth="2.5"
        />
      )}
    </svg>
  );
};

export const KakBimoBubble: React.FC<{
  mood?: BimoMood;
  nameTag?: string;
  message: string;
}> = ({ mood = 'happy', nameTag = 'Kak Bimo · Konselor', message }) => (
  <div className="nb-card-sm p-3.5 sm:p-4 flex items-center gap-3.5">
    <KakBimoPortrait mood={mood} className="w-16 h-16 shrink-0" />
    <div className="min-w-0">
      <span className="inline-block text-xs font-extrabold px-2.5 py-0.5 rounded-full border-2 border-[var(--nb-border)] bg-[#ffc933] text-[#1f1b4d] mb-1">
        {nameTag}
      </span>
      <p className="text-sm sm:text-base font-bold leading-snug">{message}</p>
    </div>
  </div>
);

const MOOD_EMOJIS = [
  { emoji: '😄', label: 'Senang & Semangat' },
  { emoji: '😌', label: 'Lega & Tenang' },
  { emoji: '🤔', label: 'Penasaran & Mikir' },
  { emoji: '😅', label: 'Agak Deg-degan' },
  { emoji: '🥺', label: 'Terharu / Campur Aduk' },
];

interface ReflectionScreenProps {
  zone: LevelZoneInfo;
  existingEntry?: JournalEntry;
  allDoneAfterThis: boolean;
  onComplete: (entry: JournalEntry) => void;
}

export const KakBimoReflectionScreen: React.FC<ReflectionScreenProps> = ({
  zone,
  existingEntry,
  allDoneAfterThis,
  onComplete,
}) => {
  const [selectedMood, setSelectedMood] = useState(
    existingEntry ? { emoji: existingEntry.moodEmoji, label: existingEntry.moodLabel } : MOOD_EMOJIS[0]
  );
  const [text, setText] = useState(existingEntry?.text || '');
  const [badgeRevealed, setBadgeRevealed] = useState(Boolean(existingEntry));
  const [bimoMood, setBimoMood] = useState<BimoMood>(existingEntry ? 'proud' : 'thinking');

  const handleSave = (skipped: boolean) => {
    soundEngine.playFanfare();
    setBimoMood('proud');
    setBadgeRevealed(true);
    const cleaned = skipped ? '' : text.trim();
    if (!existingEntry) {
      // Badge revealed first, user clicks final button to proceed
      setPendingEntry({
        levelId: zone.id,
        moodEmoji: selectedMood.emoji,
        moodLabel: selectedMood.label,
        text: cleaned,
        skipped,
      });
    } else {
      onComplete({
        levelId: zone.id,
        moodEmoji: selectedMood.emoji,
        moodLabel: selectedMood.label,
        text: cleaned,
        skipped,
      });
    }
  };

  const [pendingEntry, setPendingEntry] = useState<JournalEntry | null>(
    existingEntry || null
  );

  return (
    <section aria-labelledby="reflection-title" className="max-w-2xl mx-auto space-y-5">
      <div className="nb-card p-5 sm:p-8 space-y-6 notebook-ruled">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="flex flex-col items-center shrink-0">
            <KakBimoPortrait mood={bimoMood} className="w-24 h-24 sm:w-28 sm:h-28 animate-sway" />
            <span className="mt-2 font-display font-extrabold text-xs sm:text-sm px-3 py-0.5 rounded-full border-2 border-[var(--nb-border)] bg-[#ffc933] text-[#1f1b4d]">
              Kak Bimo · Konselor
            </span>
          </div>

          <div className="nb-card-sm p-4 sm:p-5 flex-1 space-y-2">
            <h1 id="reflection-title" className="font-display text-xl sm:text-2xl font-extrabold">
              {zone.bimoComment}
            </h1>
            <p className="text-base font-bold text-[var(--nb-muted)] leading-relaxed">
              {zone.bimoPrompt}
            </p>
          </div>
        </div>

        {/* Mood Emoji Selector */}
        <div className="space-y-2">
          <p className="font-display text-lg font-extrabold">
            1. Pilih emoji yang paling menggambarkan perasaanmu barusan:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5" role="group" aria-label="Pilih emoji perasaan">
            {MOOD_EMOJIS.map((m) => {
              const active = selectedMood.emoji === m.emoji;
              return (
                <button
                  key={m.emoji}
                  type="button"
                  disabled={badgeRevealed}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedMood(m);
                  }}
                  aria-pressed={active}
                  className={`nb-btn p-2.5 flex flex-col items-center gap-1 text-center min-h-[72px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933] ${
                    active ? 'bg-[#ffc933] text-[#1f1b4d]' : 'bg-[var(--nb-surface)]'
                  }`}
                >
                  <span className="text-3xl leading-none" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <span className="text-xs font-extrabold leading-tight">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional 1-2 Sentence Journal */}
        <div className="space-y-2">
          <label htmlFor="bimo-journal-input" className="block font-display text-lg font-extrabold">
            2. Catatan jurnal 1–2 kalimat (opsional, boleh dilewati):
          </label>
          <textarea
            id="bimo-journal-input"
            rows={3}
            disabled={badgeRevealed}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ceritakan singkat apa yang kamu rasakan atau pelajari..."
            className="w-full p-3.5 text-base font-semibold rounded-[16px] border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-ink)] placeholder:text-[var(--nb-muted)]/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
          />
        </div>

        {!badgeRevealed ? (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="nb-btn flex-1 py-3.5 px-5 bg-[#3ec7a0] text-[#1f1b4d] font-display text-lg font-extrabold min-h-[50px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
            >
              Simpan & Buka Badge!
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="nb-btn py-3.5 px-5 bg-[var(--nb-surface-alt)] text-[var(--nb-ink)] font-display text-base font-extrabold min-h-[50px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
            >
              Lewati Jurnal
            </button>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <div
              role="status"
              aria-live="polite"
              className="nb-card p-5 bg-[#fff0c2] dark:bg-[#2f286e] flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left animate-badge"
            >
              <div
                className="w-20 h-20 rounded-[20px] border-[3px] border-[var(--nb-border)] flex items-center justify-center text-5xl shrink-0"
                style={{ backgroundColor: zone.color }}
                aria-hidden="true"
              >
                {zone.badge.emoji}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#ff6b5b] dark:text-[#ffc933]">
                  Badge Zona Terbuka!
                </p>
                <h2 className="font-display text-2xl font-extrabold">{zone.badge.name}</h2>
                <p className="text-sm font-semibold text-[var(--nb-muted)]">
                  {zone.badge.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                if (pendingEntry) onComplete(pendingEntry);
              }}
              className="nb-btn w-full py-3.5 px-6 bg-[#ff6b5b] text-[#1f1b4d] font-display text-xl font-extrabold min-h-[52px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
            >
              {allDoneAfterThis ? 'Lihat Profil Diri & Tantangan 7 Hari!' : 'Kembali ke Kota Langkah'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
