import React, { useMemo, useState } from 'react';
import {
  EquippedAccessories,
  HIDDEN_BADGES,
  JournalEntry,
  LEVEL_ZONES,
  RadarInterests,
  RoadmapPlan,
  SEVEN_DAY_CHALLENGES,
  STAT_META,
  Stats,
  getPlayerRank,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { PlayerAvatarBadge } from './PlayerAvatarBadge';
import { RadarChartSvg, getCharacterArchetype } from './levels/Level2KnowYourself';

interface ProfileScreenProps {
  playerName: string;
  avatar: string;
  equipped: EquippedAccessories;
  accentHex: string;
  xp: number;
  stars: number;
  stats: Stats;
  radar: RadarInterests;
  completedLevels: number[];
  unlockedHiddenBadges: string[];
  journals: Record<number, JournalEntry>;
  roadmap: RoadmapPlan;
  challengeChecked: Record<string, boolean>;
  onUpdateRoadmap: (next: RoadmapPlan) => void;
  onToggleChallenge: (id: string) => void;
  onBackToMap: () => void;
  onPlayAgain: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  playerName,
  avatar,
  equipped,
  accentHex,
  xp,
  stars,
  stats,
  radar,
  completedLevels,
  unlockedHiddenBadges,
  journals,
  roadmap,
  challengeChecked,
  onUpdateRoadmap,
  onToggleChallenge,
  onBackToMap,
  onPlayAgain,
}) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const sortedStats = useMemo(
    () => [...STAT_META].sort((a, b) => stats[b.key] - stats[a.key]),
    [stats]
  );
  const topStrengths = sortedStats.slice(0, 2);
  const growthAreas = [...sortedStats.slice(2, 4)].reverse();
  const rank = getPlayerRank(xp);
  const archetype = getCharacterArchetype(radar);

  const handleCopyJournal = async () => {
    const lines = [
      `PROFIL DIRI & JURNAL REFLEKSI BK — ${playerName} ${avatar}`,
      `Karakter: ${archetype.title} (${rank.title})`,
      `Bintang Terkumpul: ${stars} ⭐`,
      '',
      '--- RINGKASAN JURNAL ---',
      ...LEVEL_ZONES.map((z) => {
        const entry = journals[z.id];
        return `${z.badge.emoji} ${z.title}: ${
          entry
            ? `${entry.moodEmoji} (${entry.moodLabel}) — ${
                entry.skipped || !entry.text ? '(Refleksi lewat mood emoji)' : entry.text
              }`
            : '(Belum selesai)'
        }`;
      }),
      '',
      '--- PETA JALAN 3 TAHUN ---',
      `Kelas X: ${roadmap.kelas10}`,
      `Kelas XI: ${roadmap.kelas11}`,
      `Kelas XII: ${roadmap.kelas12}`,
    ];
    const text = lines.join('\n');

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        soundEngine.playCoin();
        setCopyStatus('success');
      } else {
        throw new Error('No clipboard API');
      }
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(el);
        if (ok) {
          soundEngine.playCoin();
          setCopyStatus('success');
        } else {
          setCopyStatus('error');
        }
      } catch {
        setCopyStatus('error');
      }
    }
  };

  return (
    <section aria-labelledby="profile-heading" className="space-y-6">
      {/* Hero Summary */}
      <div className="nb-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left notebook-ruled">
        <PlayerAvatarBadge
          avatar={avatar}
          equipped={equipped}
          accentHex={accentHex}
          size="lg"
          className="animate-sway"
        />
        <div className="space-y-1.5 flex-1">
          <p className="text-sm font-extrabold text-[#ff6b5b] dark:text-[#ffc933]">
            Level {rank.level} · {rank.title} · {archetype.emoji} {archetype.title}
          </p>
          <h1 id="profile-heading" className="font-display text-3xl sm:text-4xl font-extrabold">
            Profil Diri: {playerName}
          </h1>
          <p className="text-base text-[var(--nb-muted)] font-semibold">
            Petualangan di Kota Langkah ini bukan soal nilai sempurna, melainkan keberanian mengenal
            diri dan mencoba langkah nyata.
          </p>
        </div>
      </div>

      {/* Radar Kepribadian + Strengths & Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 nb-card p-5 flex flex-col items-center justify-center space-y-2">
          <h2 className="font-display text-2xl font-extrabold text-center">
            Radar Minat & Kepribadian
          </h2>
          <RadarChartSvg radar={radar} />
          <p className="text-xs font-bold text-center text-[var(--nb-muted)]">
            {archetype.tagline}
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="nb-card p-5 space-y-3">
            <h2 className="font-display text-xl font-extrabold">🌟 Kekuatan Utamamu</h2>
            {topStrengths.map((s) => (
              <div key={s.key} className="nb-card-sm p-3.5 space-y-1">
                <div className="font-display text-base font-extrabold flex justify-between">
                  <span>
                    {s.emoji} {s.label}
                  </span>
                  <span className="tabular-nums">{stats[s.key]}</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[var(--nb-muted)]">
                  {s.strengthDesc}
                </p>
              </div>
            ))}
          </div>

          <div className="nb-card p-5 space-y-3">
            <h2 className="font-display text-xl font-extrabold">🌱 Area Pengembangan</h2>
            {growthAreas.map((s) => (
              <div key={s.key} className="nb-card-sm p-3.5 space-y-1">
                <div className="font-display text-base font-extrabold flex justify-between">
                  <span>
                    {s.emoji} {s.label}
                  </span>
                  <span className="tabular-nums">{stats[s.key]}</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[var(--nb-muted)]">
                  <strong>Langkah kecil:</strong> {s.growthTip}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tantangan 7 Hari Checklist */}
      <div className="nb-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">
            🗓️ Tantangan 7 Hari di Dunia Nyata
          </h2>
          <p className="text-sm font-semibold text-[var(--nb-muted)]">
            Centang misi kecil yang sudah berhasil kamu coba di sekolah atau di rumah minggu ini!
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SEVEN_DAY_CHALLENGES.map((ch) => {
            const checked = Boolean(challengeChecked[ch.id]);
            return (
              <button
                key={ch.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => {
                  soundEngine.playCoin();
                  onToggleChallenge(ch.id);
                }}
                className={`nb-btn p-4 text-left flex flex-col justify-between gap-2 ${
                  checked
                    ? 'bg-[#3ec7a0] text-[#1f1b4d]'
                    : 'bg-[var(--nb-surface-alt)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-3xl leading-none">{ch.emoji}</span>
                  <span className="w-7 h-7 rounded-[8px] border-2 border-[#1f1b4d] bg-white text-[#1f1b4d] flex items-center justify-center font-extrabold">
                    {checked ? '✓' : ''}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="font-display text-base font-extrabold leading-snug">
                    {ch.title}
                  </div>
                  <p className="text-xs font-semibold opacity-85">{ch.tip}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Badges & Hidden Badges */}
      <div className="nb-card p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl font-extrabold">🏅 Badge & Lencana Kejutan</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {LEVEL_ZONES.map((z) => {
            const got = completedLevels.includes(z.id);
            return (
              <div
                key={z.badge.id}
                className={`nb-card-sm p-3 text-center flex flex-col items-center gap-1 ${
                  got ? '' : 'opacity-50'
                }`}
              >
                <span className="text-3xl">{got ? z.badge.emoji : '🔒'}</span>
                <span className="font-display text-sm font-extrabold">{z.badge.name}</span>
              </div>
            );
          })}
        </div>

        <div className="pt-2 space-y-2">
          <p className="text-sm font-extrabold text-[var(--nb-muted)]">
            Lencana Kejutan Tersembunyi ({unlockedHiddenBadges.length} / {HIDDEN_BADGES.length}):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {HIDDEN_BADGES.map((hb) => {
              const unlocked = unlockedHiddenBadges.includes(hb.id);
              return (
                <div
                  key={hb.id}
                  className={`nb-card-sm p-3 flex items-center gap-2.5 ${
                    unlocked ? 'bg-[#fff0c2] dark:bg-[#2f286e]' : 'opacity-60'
                  }`}
                >
                  <span className="text-2xl">{unlocked ? hb.emoji : '❓'}</span>
                  <div>
                    <div className="font-display text-sm font-extrabold">
                      {unlocked ? hb.name : 'Lencana Rahasia'}
                    </div>
                    <p className="text-[11px] font-semibold text-[var(--nb-muted)]">
                      {unlocked ? hb.description : 'Jelajahi aksi unik di tiap zona untuk membuka.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editable 3-Year Roadmap + Journal Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="nb-card p-5 space-y-3 notebook-ruled">
          <h2 className="font-display text-2xl font-extrabold">🗺️ Peta Jalan 3 Tahun (Bisa Diedit)</h2>
          {(['kelas10', 'kelas11', 'kelas12'] as const).map((k, idx) => (
            <div key={k} className="space-y-1">
              <label htmlFor={`prof-${k}`} className="text-xs font-extrabold text-[var(--nb-muted)]">
                Kelas {idx === 0 ? 'X' : idx === 1 ? 'XI' : 'XII'}
              </label>
              <textarea
                id={`prof-${k}`}
                rows={2}
                value={roadmap[k]}
                onChange={(e) => onUpdateRoadmap({ ...roadmap, [k]: e.target.value })}
                className="w-full p-2.5 text-sm font-bold rounded-[12px] border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-ink)]"
              />
            </div>
          ))}
        </div>

        <div className="nb-card p-5 space-y-3 notebook-ruled">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold">📔 Jurnal Refleksimu</h2>
            <button
              type="button"
              onClick={handleCopyJournal}
              className="nb-btn px-3.5 py-2 bg-[#5aa9ff] text-[#1f1b4d] font-display text-sm font-extrabold"
            >
              📋 Salin Jurnal
            </button>
          </div>

          {copyStatus === 'success' && (
            <p role="status" className="text-xs font-extrabold text-[#167a5c] dark:text-[#5eead4]">
              ✅ Ringkasan profil & jurnal berhasil disalin ke clipboard!
            </p>
          )}
          {copyStatus === 'error' && (
            <p role="alert" className="text-xs font-extrabold text-[#c92a2a] dark:text-[#ff9c92]">
              ⚠️ Tidak dapat menyalin otomatis, silakan blok dan salin manual ya.
            </p>
          )}

          <div className="space-y-2.5">
            {LEVEL_ZONES.map((z) => {
              const entry = journals[z.id];
              return (
                <div key={z.id} className="nb-card-sm p-3 space-y-0.5">
                  <div className="text-xs font-extrabold text-[var(--nb-muted)] flex justify-between">
                    <span>
                      {z.badge.emoji} {z.title}
                    </span>
                    {entry && <span>{entry.moodEmoji} {entry.moodLabel}</span>}
                  </div>
                  <p className="text-sm font-semibold">
                    {entry
                      ? entry.skipped || !entry.text
                        ? '(Refleksi perasaan dicatat lewat emoji)'
                        : entry.text
                      : '(Belum diselesaikan)'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="nb-card p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-sm sm:text-base font-bold text-[var(--nb-muted)]">
          Mau coba jalur berbeda atau buka lencana kejutan yang belum terbuka?
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="nb-btn px-5 py-3 bg-[#ffc933] text-[#1f1b4d] font-display text-lg font-extrabold"
          >
            Kembali ke Kota Langkah
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="nb-btn px-5 py-3 bg-[#ff6b5b] text-[#1f1b4d] font-display text-lg font-extrabold"
          >
            Main lagi
          </button>
        </div>
      </div>
    </section>
  );
};
