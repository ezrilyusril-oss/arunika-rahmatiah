/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AccessoryShopModal } from './components/AccessoryShopModal';
import { CityMap } from './components/CityMap';
import { ConfettiBurst } from './components/ConfettiBurst';
import { GuruBkFloatingAndDialog } from './components/GuruBkModal';
import { KakBimoReflectionScreen } from './components/KakBimo';
import { PlayerAvatarBadge } from './components/PlayerAvatarBadge';
import { ProfileScreen } from './components/ProfileScreen';
import { SurpriseEventModal } from './components/SurpriseEventModal';
import { Level1SchoolGate } from './components/levels/Level1SchoolGate';
import { Level2KnowYourself } from './components/levels/Level2KnowYourself';
import { Level3TimeTower } from './components/levels/Level3TimeTower';
import { Level4FriendshipPark } from './components/levels/Level4FriendshipPark';
import { Level5FuturePeak } from './components/levels/Level5FuturePeak';
import {
  AVATARS,
  AccessoryItem,
  EquippedAccessories,
  HIDDEN_BADGES,
  JournalEntry,
  LEVEL_ZONES,
  RadarInterests,
  RoadmapPlan,
  SURPRISE_EVENTS,
  STAT_META,
  Screen,
  Stats,
  SurpriseEvent,
  THEME_ACCENTS,
  ThemeAccentId,
  clampStat,
  getPlayerRank,
} from './types/game';
import { soundEngine } from './utils/sound';

function GameLogo({ accentHex }: { accentHex: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[4px_4px_0px_var(--nb-shadow)]"
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="14" y="18" width="92" height="86" rx="22" fill="#ffc933" stroke="#1f1b4d" strokeWidth="6" />
      <rect x="26" y="10" width="16" height="18" rx="6" fill={accentHex} stroke="#1f1b4d" strokeWidth="5" />
      <rect x="78" y="10" width="16" height="18" rx="6" fill="#3ec7a0" stroke="#1f1b4d" strokeWidth="5" />
      <circle cx="60" cy="60" r="26" fill="#fff6e0" stroke="#1f1b4d" strokeWidth="5" />
      <path
        d="M60 40 L67 56 L82 60 L67 66 L60 82 L53 66 L38 60 L53 56 Z"
        fill="#5aa9ff"
        stroke="#1f1b4d"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="60" r="5" fill={accentHex} stroke="#1f1b4d" strokeWidth="3" />
    </svg>
  );
}

export default function App() {
  // Light/dark mode following OS preference initially (stored only in React state)
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Audio controls
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [bgmOn, setBgmOn] = useState<boolean>(false);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
    if (next) setBgmOn(false);
  };

  const handleToggleBgm = () => {
    if (isMuted) {
      setIsMuted(false);
      soundEngine.setMuted(false);
    }
    if (bgmOn) {
      soundEngine.stopBgm();
      setBgmOn(false);
    } else {
      soundEngine.startBgm();
      setBgmOn(true);
    }
  };

  // Player Profile & Customization State
  const [screen, setScreen] = useState<Screen>('WELCOME');
  const [playerName, setPlayerName] = useState<string>('');
  const [nameError, setNameError] = useState<string>('');
  const [avatar, setAvatar] = useState<string>('🦊');
  const [themeAccent, setThemeAccent] = useState<ThemeAccentId>('coral');
  const [ownedAccessories, setOwnedAccessories] = useState<string[]>([]);
  const [equipped, setEquipped] = useState<EquippedAccessories>({});
  const [shopOpen, setShopOpen] = useState<boolean>(false);

  // Progression & Stats State
  const [xp, setXp] = useState<number>(0);
  const [stars, setStars] = useState<number>(20); // starter coins so players can try the shop early!
  const [classBaseStars] = useState<number>(385); // collaborative class pool baseline
  const [stats, setStats] = useState<Stats>({
    percayaDiri: 50,
    relasiSosial: 50,
    fokusBelajar: 50,
    kesehatanEmosi: 50,
  });
  const [radar, setRadar] = useState<RadarInterests>({
    kreatif: 25,
    sosial: 25,
    analitis: 25,
    teknis: 25,
    organisasi: 25,
    empati: 25,
  });

  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [unlockedHiddenBadges, setUnlockedHiddenBadges] = useState<string[]>([]);
  const [journals, setJournals] = useState<Record<number, JournalEntry>>({});
  const [roadmap, setRoadmap] = useState<RoadmapPlan>({
    kelas10: 'Mengenal teman baru, mencoba 1 ekskul sesuai minat, dan melatih fokus belajar.',
    kelas11: 'Memilih peminatan mata pelajaran yang sejalan dengan minat & bakat.',
    kelas12: 'Menyiapkan rencana karier/kuliah dan berdiskusi bersama Guru BK serta orang tua.',
  });
  const [challengeChecked, setChallengeChecked] = useState<Record<string, boolean>>({});

  // Visual Juice & Modals
  const [confettiOn, setConfettiOn] = useState<boolean>(false);
  const [shakeScreen, setShakeScreen] = useState<boolean>(false);
  const [toastBanner, setToastBanner] = useState<string>('');
  const [surpriseEvent, setSurpriseEvent] = useState<SurpriseEvent | null>(null);
  const [triggeredSurpriseLevels, setTriggeredSurpriseLevels] = useState<number[]>([]);
  const [bkOpen, setBkOpen] = useState<boolean>(false);

  const accentHex = useMemo(
    () => THEME_ACCENTS.find((t) => t.id === themeAccent)?.hex || '#ff6b5b',
    [themeAccent]
  );

  const triggerConfetti = () => {
    setConfettiOn(true);
    window.setTimeout(() => setConfettiOn(false), 2600);
  };

  const triggerShake = () => {
    setShakeScreen(true);
    window.setTimeout(() => setShakeScreen(false), 400);
  };

  const showToast = (msg: string) => {
    setToastBanner(msg);
    window.setTimeout(() => setToastBanner(''), 3400);
  };

  const handleUpdateStats = (delta: Partial<Stats>, addXp: number, addCoins: number) => {
    setStats((prev) => ({
      percayaDiri: clampStat(prev.percayaDiri + (delta.percayaDiri ?? 0)),
      relasiSosial: clampStat(prev.relasiSosial + (delta.relasiSosial ?? 0)),
      fokusBelajar: clampStat(prev.fokusBelajar + (delta.fokusBelajar ?? 0)),
      kesehatanEmosi: clampStat(prev.kesehatanEmosi + (delta.kesehatanEmosi ?? 0)),
    }));
    if (addXp > 0) setXp((x) => x + addXp);
    if (addCoins > 0) setStars((s) => s + addCoins);
  };

  const handleUnlockHiddenBadge = (badgeId: string) => {
    if (unlockedHiddenBadges.includes(badgeId)) return;
    const info = HIDDEN_BADGES.find((b) => b.id === badgeId);
    setUnlockedHiddenBadges((prev) => [...prev, badgeId]);
    if (info) {
      soundEngine.playFanfare();
      triggerConfetti();
      showToast(`🎉 Lencana Kejutan Terbuka: ${info.emoji} ${info.name}!`);
    }
  };

  const handleStartAdventure = () => {
    const trimmed = playerName.trim();
    if (!trimmed) {
      setNameError('Yuk isi nama panggilanmu dulu sebelum berangkat ke Kota Langkah!');
      return;
    }
    soundEngine.playFanfare();
    setNameError('');
    setPlayerName(trimmed);
    setScreen('MAP');
  };

  const handleEnterZone = (zoneId: number) => {
    setCurrentLevelId(zoneId);
    setScreen('LEVEL');

    // Trigger a surprise event mid-adventure on Level 2, 3, or 4 once
    if ([2, 3, 4].includes(zoneId) && !triggeredSurpriseLevels.includes(zoneId)) {
      const evt = SURPRISE_EVENTS[(zoneId - 2) % SURPRISE_EVENTS.length];
      setTriggeredSurpriseLevels((prev) => [...prev, zoneId]);
      window.setTimeout(() => {
        soundEngine.playAlert();
        triggerShake();
        setSurpriseEvent(evt);
      }, 650);
    }
  };

  const handleLevelGameplayFinished = () => {
    triggerConfetti();
    setScreen('REFLECTION');
  };

  const handleCompleteReflection = (entry: JournalEntry) => {
    setJournals((prev) => ({ ...prev, [entry.levelId]: entry }));
    const alreadyDone = completedLevels.includes(entry.levelId);
    const nextCompleted = alreadyDone ? completedLevels : [...completedLevels, entry.levelId];
    if (!alreadyDone) {
      setCompletedLevels(nextCompleted);
      handleUpdateStats({}, 40, 20);
      triggerConfetti();
    }
    if (nextCompleted.length >= LEVEL_ZONES.length) {
      setScreen('PROFILE');
    } else {
      setScreen('MAP');
    }
  };

  const handleBuyAndEquip = (item: AccessoryItem) => {
    if (stars < item.price || ownedAccessories.includes(item.id)) return;
    setStars((s) => s - item.price);
    setOwnedAccessories((prev) => [...prev, item.id]);
    setEquipped((prev) => ({ ...prev, [item.slot]: item.id }));
    showToast(`✨ ${item.emoji} ${item.name} berhasil dibeli dan dipasang!`);
  };

  const handleToggleEquip = (item: AccessoryItem) => {
    setEquipped((prev) => ({
      ...prev,
      [item.slot]: prev[item.slot] === item.id ? undefined : item.id,
    }));
  };

  const handleResetGame = () => {
    soundEngine.playPop();
    setScreen('WELCOME');
    setPlayerName('');
    setNameError('');
    setAvatar('🦊');
    setThemeAccent('coral');
    setOwnedAccessories([]);
    setEquipped({});
    setXp(0);
    setStars(20);
    setStats({
      percayaDiri: 50,
      relasiSosial: 50,
      fokusBelajar: 50,
      kesehatanEmosi: 50,
    });
    setRadar({
      kreatif: 25,
      sosial: 25,
      analitis: 25,
      teknis: 25,
      organisasi: 25,
      empati: 25,
    });
    setCompletedLevels([]);
    setCurrentLevelId(1);
    setUnlockedHiddenBadges([]);
    setJournals({});
    setChallengeChecked({});
    setTriggeredSurpriseLevels([]);
  };

  const currentZone = LEVEL_ZONES.find((z) => z.id === currentLevelId) || LEVEL_ZONES[0];
  const rank = getPlayerRank(xp);

  return (
    <div className={`min-h-screen flex flex-col pb-24 ${shakeScreen ? 'animate-shake' : ''}`}>
      <ConfettiBurst active={confettiOn} />

      {/* Toast Notification for Hidden Badges & Purchases */}
      {toastBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 nb-card-sm px-5 py-3 bg-[#ffc933] text-[#1f1b4d] font-display font-extrabold text-sm sm:text-base animate-pop"
        >
          {toastBanner}
        </div>
      )}

      {/* Compact Sticky HUD on active screens */}
      {screen !== 'WELCOME' && (
        <header className="sticky top-0 z-30 border-b-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)]/95 backdrop-blur-sm">
          <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <PlayerAvatarBadge
                  avatar={avatar}
                  equipped={equipped}
                  accentHex={accentHex}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm sm:text-base leading-tight truncate">
                    {playerName}
                  </div>
                  <div className="text-[11px] font-extrabold text-[var(--nb-muted)] flex items-center gap-2">
                    <span>Lv.{rank.level} ({xp} XP)</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#d97706] dark:text-[#ffc933]">⭐ {stars}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {screen !== 'MAP' && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setScreen('MAP');
                    }}
                    className="nb-btn bg-[#ffc933] text-[#1f1b4d] px-2.5 sm:px-3 py-1 text-xs font-extrabold whitespace-nowrap"
                  >
                    🗺️ Peta
                  </button>
                )}
                {completedLevels.length >= LEVEL_ZONES.length && screen !== 'PROFILE' && (
                  <button
                    type="button"
                    onClick={() => setScreen('PROFILE')}
                    className="nb-btn bg-[#3ec7a0] text-[#1f1b4d] px-2.5 sm:px-3 py-1 text-xs font-extrabold whitespace-nowrap"
                  >
                    Profil Diri
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleToggleBgm}
                  aria-label={bgmOn ? 'Matikan musik latar' : 'Putar musik latar ceria'}
                  title={bgmOn ? 'Musik: Nyala' : 'Musik: Mati'}
                  className={`nb-btn w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-sm ${
                    bgmOn ? 'bg-[#3ec7a0] text-[#1f1b4d]' : 'bg-[var(--nb-surface-alt)]'
                  }`}
                >
                  🎵
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                  title={isMuted ? 'Suara Dibisukan' : 'Suara Nyala'}
                  className="nb-btn bg-[var(--nb-surface-alt)] w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-sm"
                >
                  {isMuted ? '🔇' : '🔊'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsDark((d) => !d)}
                  aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                  title={isDark ? 'Mode Terang' : 'Mode Gelap'}
                  className="nb-btn bg-[var(--nb-surface-alt)] w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-sm"
                >
                  🌓
                </button>
              </div>
            </div>

            {/* 4 Animated Status Bars */}
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-3"
              aria-label="Status Perkembangan Diri"
            >
              {STAT_META.map((stat) => {
                const value = stats[stat.key];
                return (
                  <div key={stat.key} className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between text-[11px] font-bold leading-tight">
                      <span className="truncate">
                        {stat.emoji} {stat.label}
                      </span>
                      <span className="tabular-nums ml-1">{value}</span>
                    </div>
                    <div
                      className="h-2 sm:h-2.5 w-full rounded-full border-2 border-[var(--nb-border)] bg-[var(--nb-bg)] overflow-hidden"
                      role="progressbar"
                      aria-label={stat.label}
                      aria-valuenow={value}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full status-bar-fill rounded-full"
                        style={{
                          width: `${value}%`,
                          backgroundColor: stat.barColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* ==================== WELCOME SCREEN ==================== */}
        {screen === 'WELCOME' && (
          <section aria-labelledby="welcome-title">
            <div className="flex justify-end gap-2 mb-4">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                className="nb-btn bg-[var(--nb-surface)] px-3 py-2 text-sm font-bold"
              >
                {isMuted ? '🔇 Bisu' : '🔊 Suara'}
              </button>
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                className="nb-btn bg-[var(--nb-surface)] px-3.5 py-2 text-sm font-bold flex items-center gap-1.5"
              >
                <span>🌓</span>
                <span>{isDark ? 'Mode Gelap' : 'Mode Terang'}</span>
              </button>
            </div>

            <div className="nb-card p-6 sm:p-10 notebook-ruled">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="animate-sway">
                  <GameLogo accentHex={accentHex} />
                </div>
                <p className="text-sm sm:text-base font-extrabold text-[#ff6b5b] dark:text-[#ffc933]">
                  Petualangan BK Kelas X · Kota Langkah
                </p>
                <h1
                  id="welcome-title"
                  className="font-display text-3xl sm:text-5xl font-extrabold leading-tight max-w-3xl"
                >
                  Petualangan Jadi Diri Sendiri
                </h1>
                <p className="text-base sm:text-lg text-[var(--nb-muted)] max-w-2xl leading-relaxed">
                  Jelajahi 5 zona unik bersama Kak Bimo dan teman-teman sekelasmu! Bukan ujian,
                  bukan kuis—setiap zona punya permainan seru untuk mengenal dirimu sendiri.
                </p>
                <p className="text-sm font-extrabold text-[var(--nb-ink)]">
                  Dibuat oleh: RAHMATIAH, S.Pd, G.r
                </p>
              </div>

              {/* Player Setup (NO <form> tag!) */}
              <div className="mt-7 space-y-5 max-w-xl mx-auto">
                <div>
                  <label
                    htmlFor="player-name-input"
                    className="block font-display text-lg font-extrabold mb-1.5"
                  >
                    1. Nama panggilanmu:
                  </label>
                  <input
                    id="player-name-input"
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => {
                      setPlayerName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleStartAdventure();
                      }
                    }}
                    placeholder="Contoh: Raka, Nadia, Bintang..."
                    className="w-full px-4 py-3 text-base sm:text-lg font-bold rounded-[16px] border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-ink)] placeholder:text-[var(--nb-muted)]/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
                  />
                  {nameError && (
                    <p role="alert" className="mt-2 text-sm font-bold text-[#c92a2a] dark:text-[#ff9c92]">
                      {nameError}
                    </p>
                  )}
                </div>

                <div>
                  <p id="avatar-pick-label" className="font-display text-lg font-extrabold mb-2">
                    2. Pilih avatar karaktermu:
                  </p>
                  <div
                    role="group"
                    aria-labelledby="avatar-pick-label"
                    className="grid grid-cols-3 sm:grid-cols-6 gap-2.5"
                  >
                    {AVATARS.map((av) => {
                      const active = avatar === av.emoji;
                      return (
                        <button
                          key={av.emoji}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setAvatar(av.emoji);
                          }}
                          aria-label={`Pilih avatar ${av.label}`}
                          aria-pressed={active}
                          className={`nb-btn py-3 flex items-center justify-center min-h-[66px] ${
                            active ? 'bg-[#ffc933]' : 'bg-[var(--nb-surface)]'
                          }`}
                        >
                          <span
                            className={`text-3xl sm:text-4xl leading-none ${
                              active ? 'animate-sway' : ''
                            }`}
                            aria-hidden="true"
                          >
                            {av.emoji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-display text-lg font-extrabold mb-2">
                    3. Pilih warna tema karaktermu:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {THEME_ACCENTS.map((t) => {
                      const active = themeAccent === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setThemeAccent(t.id);
                          }}
                          aria-pressed={active}
                          className={`nb-btn px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#1f1b4d] ${
                            active ? 'ring-4 ring-[#1f1b4d] dark:ring-[#fff6e0]' : ''
                          }`}
                          style={{ backgroundColor: t.hex }}
                        >
                          {t.name} {active ? '✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleStartAdventure}
                    className="nb-btn w-full py-4 px-6 text-[#1f1b4d] font-display text-xl sm:text-2xl font-extrabold"
                    style={{ backgroundColor: accentHex }}
                  >
                    Masuk ke Kota Langkah!
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== KOTA LANGKAH MAP ==================== */}
        {screen === 'MAP' && (
          <CityMap
            playerName={playerName}
            avatar={avatar}
            equipped={equipped}
            accentHex={accentHex}
            completedLevels={completedLevels}
            currentZoneId={currentLevelId}
            classStarsTotal={classBaseStars + stars}
            onEnterZone={handleEnterZone}
            onOpenShop={() => setShopOpen(true)}
            onOpenProfile={() => setScreen('PROFILE')}
          />
        )}

        {/* ==================== LEVEL GAMEPLAY SCREENS ==================== */}
        {screen === 'LEVEL' && currentLevelId === 1 && (
          <Level1SchoolGate
            playerName={playerName}
            avatar={avatar}
            equipped={equipped}
            accentHex={accentHex}
            onUpdateStats={handleUpdateStats}
            onUnlockHiddenBadge={handleUnlockHiddenBadge}
            onCompleteLevel={handleLevelGameplayFinished}
          />
        )}

        {screen === 'LEVEL' && currentLevelId === 2 && (
          <Level2KnowYourself
            playerName={playerName}
            avatar={avatar}
            radar={radar}
            onUpdateRadar={setRadar}
            onUpdateStats={handleUpdateStats}
            onUnlockHiddenBadge={handleUnlockHiddenBadge}
            onCompleteLevel={handleLevelGameplayFinished}
          />
        )}

        {screen === 'LEVEL' && currentLevelId === 3 && (
          <Level3TimeTower
            onUpdateStats={handleUpdateStats}
            onUnlockHiddenBadge={handleUnlockHiddenBadge}
            onTriggerShake={triggerShake}
            onCompleteLevel={handleLevelGameplayFinished}
          />
        )}

        {screen === 'LEVEL' && currentLevelId === 4 && (
          <Level4FriendshipPark
            playerName={playerName}
            onUpdateStats={handleUpdateStats}
            onUnlockHiddenBadge={handleUnlockHiddenBadge}
            onCompleteLevel={handleLevelGameplayFinished}
          />
        )}

        {screen === 'LEVEL' && currentLevelId === 5 && (
          <Level5FuturePeak
            playerName={playerName}
            avatar={avatar}
            equipped={equipped}
            accentHex={accentHex}
            roadmap={roadmap}
            onUpdateRoadmap={setRoadmap}
            onUpdateStats={handleUpdateStats}
            onCompleteLevel={handleLevelGameplayFinished}
          />
        )}

        {/* ==================== KAK BIMO REFLECTION ==================== */}
        {screen === 'REFLECTION' && (
          <KakBimoReflectionScreen
            zone={currentZone}
            existingEntry={journals[currentZone.id]}
            allDoneAfterThis={
              completedLevels.includes(currentZone.id)
                ? completedLevels.length >= LEVEL_ZONES.length
                : completedLevels.length + 1 >= LEVEL_ZONES.length
            }
            onComplete={handleCompleteReflection}
          />
        )}

        {/* ==================== PROFIL DIRI ==================== */}
        {screen === 'PROFILE' && (
          <ProfileScreen
            playerName={playerName}
            avatar={avatar}
            equipped={equipped}
            accentHex={accentHex}
            xp={xp}
            stars={stars}
            stats={stats}
            radar={radar}
            completedLevels={completedLevels}
            unlockedHiddenBadges={unlockedHiddenBadges}
            journals={journals}
            roadmap={roadmap}
            challengeChecked={challengeChecked}
            onUpdateRoadmap={setRoadmap}
            onToggleChallenge={(id) =>
              setChallengeChecked((prev) => ({ ...prev, [id]: !prev[id] }))
            }
            onBackToMap={() => setScreen('MAP')}
            onPlayAgain={handleResetGame}
          />
        )}
      </main>

      <footer className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-6 pb-2 text-center text-xs sm:text-sm font-bold text-[var(--nb-muted)]">
        Petualangan Jadi Diri Sendiri · Pembuat Website: RAHMATIAH, S.Pd, G.r
      </footer>

      {/* Accessory Shop Modal */}
      <AccessoryShopModal
        open={shopOpen}
        onClose={() => setShopOpen(false)}
        avatar={avatar}
        stars={stars}
        ownedIds={ownedAccessories}
        equipped={equipped}
        themeAccent={themeAccent}
        onBuyAndEquip={handleBuyAndEquip}
        onToggleEquip={handleToggleEquip}
        onChangeThemeAccent={setThemeAccent}
      />

      {/* Random Mid-Level Surprise Event */}
      <SurpriseEventModal
        event={surpriseEvent}
        onResolve={(effects, coins) => {
          handleUpdateStats(effects, 15, coins);
          setSurpriseEvent(null);
        }}
      />

      {/* Always-visible Guru BK Floating Button & Dialog */}
      <GuruBkFloatingAndDialog
        open={bkOpen}
        onOpen={() => setBkOpen(true)}
        onClose={() => setBkOpen(false)}
        playerName={playerName}
      />
    </div>
  );
}
