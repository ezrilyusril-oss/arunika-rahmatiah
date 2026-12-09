import React, { useEffect, useState } from 'react';
import { EquippedAccessories, LEVEL_ZONES, LevelZoneInfo } from '../types/game';
import { soundEngine } from '../utils/sound';
import { KakBimoBubble } from './KakBimo';
import { PlayerAvatarBadge } from './PlayerAvatarBadge';

interface CityMapProps {
  playerName: string;
  avatar: string;
  equipped: EquippedAccessories;
  accentHex: string;
  completedLevels: number[];
  currentZoneId: number;
  classStarsTotal: number;
  onEnterZone: (zoneId: number) => void;
  onOpenShop: () => void;
  onOpenProfile: () => void;
}

export const CityMap: React.FC<CityMapProps> = ({
  playerName,
  avatar,
  equipped,
  accentHex,
  completedLevels,
  currentZoneId,
  classStarsTotal,
  onEnterZone,
  onOpenShop,
  onOpenProfile,
}) => {
  const [walkerZoneId, setWalkerZoneId] = useState<number>(currentZoneId);
  const [walkingToId, setWalkingToId] = useState<number | null>(null);

  useEffect(() => {
    setWalkerZoneId(currentZoneId);
  }, [currentZoneId]);

  const activeWalkerZone =
    LEVEL_ZONES.find((z) => z.id === (walkingToId ?? walkerZoneId)) || LEVEL_ZONES[0];

  const isUnlocked = (id: number) => id === 1 || completedLevels.includes(id - 1);

  const handleTapZone = (zone: LevelZoneInfo) => {
    if (!isUnlocked(zone.id) || walkingToId !== null) return;
    soundEngine.playStep();
    if (walkerZoneId === zone.id) {
      onEnterZone(zone.id);
      return;
    }
    setWalkingToId(zone.id);
    window.setTimeout(() => {
      soundEngine.playPop();
      setWalkerZoneId(zone.id);
      setWalkingToId(null);
      onEnterZone(zone.id);
    }, 650);
  };

  const classGoalPercent = Math.min(100, Math.round((classStarsTotal / 500) * 100));

  return (
    <section aria-labelledby="kota-title" className="space-y-5">
      {/* Intro & Class Collaborative Goal (no individual ranking!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 nb-card p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-[var(--nb-muted)]">
                Peta Interaktif · {completedLevels.length} / {LEVEL_ZONES.length} Zona Dijelajahi
              </p>
              <h1 id="kota-title" className="font-display text-2xl sm:text-3xl font-extrabold">
                Selamat Datang di Kota Langkah!
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenShop();
              }}
              className="nb-btn bg-[#ffc933] text-[#1f1b4d] px-3.5 py-2 font-display text-sm sm:text-base font-extrabold shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
            >
              🧢 Toko Avatar
            </button>
          </div>
          <KakBimoBubble
            mood="happy"
            message={`Ketuk zona yang terbuka untuk mengajak ${playerName} berjalan ke sana!`}
          />
        </div>

        {/* Collective Class Goal */}
        <div className="lg:col-span-5 nb-card p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[var(--nb-muted)]">
              Misi Kolaborasi Kelas X (Tanpa Peringkat Individu)
            </p>
            <h2 className="font-display text-xl font-extrabold flex items-center justify-between">
              <span>⭐ Target Bersama Kelas</span>
              <span className="tabular-nums">{classStarsTotal} / 500</span>
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[var(--nb-muted)]">
              Setiap bintang yang kamu kumpulkan ikut mengisi tabung semangat satu kelas!
            </p>
          </div>

          <div className="space-y-2">
            <div
              className="h-4 w-full rounded-full border-[3px] border-[var(--nb-border)] bg-[var(--nb-bg)] overflow-hidden"
              role="progressbar"
              aria-label="Target bintang bersama kelas"
              aria-valuenow={classStarsTotal}
              aria-valuemin={0}
              aria-valuemax={500}
            >
              <div
                className="h-full status-bar-fill rounded-full bg-[#3ec7a0]"
                style={{ width: `${classGoalPercent}%` }}
              />
            </div>

            {completedLevels.length === LEVEL_ZONES.length && (
              <button
                type="button"
                onClick={onOpenProfile}
                className="nb-btn w-full py-2.5 bg-[#3ec7a0] text-[#1f1b4d] font-display text-base font-extrabold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
              >
                🌟 Buka Profil Diri & Tantangan 7 Hari
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Illustrative Interactive Kota Langkah Map */}
      <div className="nb-card p-3 sm:p-5 overflow-hidden">
        <div className="relative w-full h-[360px] sm:h-[430px] rounded-[16px] border-[3px] border-[var(--nb-border)] bg-[#dff5e1] dark:bg-[#192b49] overflow-hidden">
          {/* Decorative Illustrated Map Background SVG */}
          <svg
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {/* River */}
            <path
              d="M -20 120 Q 250 180 480 110 T 1020 150"
              fill="none"
              stroke="#5aa9ff"
              strokeWidth="46"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Hills */}
            <ellipse cx="870" cy="430" rx="190" ry="120" fill="#b8e9c0" opacity="0.55" />
            <ellipse cx="140" cy="450" rx="220" ry="100" fill="#ffe799" opacity="0.45" />
            {/* Main Winding Road connecting the 5 zones */}
            <path
              d="M 160 370 Q 260 220 360 180 T 560 340 T 740 170 T 880 310"
              fill="none"
              stroke="#fff6e0"
              strokeWidth="26"
              strokeLinecap="round"
            />
            <path
              d="M 160 370 Q 260 220 360 180 T 560 340 T 740 170 T 880 310"
              fill="none"
              stroke="#1f1b4d"
              strokeWidth="4"
              strokeDasharray="12 12"
              strokeLinecap="round"
            />
            {/* Cute trees & clouds */}
            <circle cx="90" cy="80" r="24" fill="#ffffff" opacity="0.8" />
            <circle cx="115" cy="76" r="28" fill="#ffffff" opacity="0.8" />
            <circle cx="620" cy="70" r="22" fill="#ffffff" opacity="0.8" />
            <circle cx="650" cy="68" r="26" fill="#ffffff" opacity="0.8" />
          </svg>

          {/* 5 Interactive Zone Pins */}
          {LEVEL_ZONES.map((zone) => {
            const unlocked = isUnlocked(zone.id);
            const done = completedLevels.includes(zone.id);
            const isHere = activeWalkerZone.id === zone.id;

            return (
              <button
                key={zone.id}
                type="button"
                disabled={!unlocked}
                onClick={() => handleTapZone(zone)}
                aria-label={`Zona ${zone.id}: ${zone.title}${done ? ', sudah selesai' : unlocked ? ', siap dimainkan' : ', masih terkunci'}`}
                style={{
                  left: `${zone.mapX}%`,
                  top: `${zone.mapY}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933] rounded-[18px] ${
                  unlocked ? 'cursor-pointer z-10' : 'cursor-not-allowed opacity-75 z-0'
                }`}
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] border-[3px] border-[#1f1b4d] shadow-[4px_4px_0px_#1f1b4d] flex items-center justify-center text-2xl sm:text-3xl transition-transform ${
                    unlocked ? 'group-hover:-translate-y-1 group-active:translate-y-1' : ''
                  } ${isHere ? 'ring-4 ring-[#ffffff]' : ''}`}
                  style={{ backgroundColor: unlocked ? zone.color : '#cbd5e1' }}
                >
                  {unlocked ? zone.emoji : '🔒'}
                </div>
                <span className="px-2.5 py-0.5 rounded-[10px] border-2 border-[#1f1b4d] bg-[#fff6e0] text-[#1f1b4d] font-display text-[11px] sm:text-xs font-extrabold whitespace-nowrap shadow-[2px_2px_0px_#1f1b4d]">
                  {zone.id}. {zone.title} {done ? '✅' : ''}
                </span>
              </button>
            );
          })}

          {/* Walking Player Avatar on Map */}
          <div
            className="absolute z-20 pointer-events-none transition-all duration-700 ease-in-out"
            style={{
              left: `${activeWalkerZone.mapX}%`,
              top: `calc(${activeWalkerZone.mapY}% - 44px)`,
              transform: 'translate(-50%, -50%)',
            }}
            aria-hidden="true"
          >
            <PlayerAvatarBadge
              avatar={avatar}
              equipped={equipped}
              accentHex={accentHex}
              size="sm"
              walking={walkingToId !== null}
              className="shadow-[3px_3px_0px_#1f1b4d]"
            />
          </div>
        </div>

        {/* Accessible Quick Zone List below Map for Mobile Thumb & Keyboard Navigation */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {LEVEL_ZONES.map((zone) => {
            const unlocked = isUnlocked(zone.id);
            const done = completedLevels.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                disabled={!unlocked}
                onClick={() => handleTapZone(zone)}
                className={`nb-btn p-3 text-left flex items-center gap-2.5 min-h-[54px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933] ${
                  done
                    ? 'bg-[#e8fbf4] dark:bg-[#1e3d42]'
                    : unlocked
                    ? 'bg-[var(--nb-surface-alt)]'
                    : 'bg-[var(--nb-surface)] opacity-60'
                }`}
              >
                <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                  {unlocked ? zone.emoji : '🔒'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-extrabold truncate">
                    {zone.id}. {zone.title} {done ? '✅' : ''}
                  </div>
                  <div className="text-[11px] font-bold text-[var(--nb-muted)] truncate">
                    {zone.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
