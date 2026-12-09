import React, { useEffect } from 'react';
import {
  ACCESSORIES,
  AccessoryItem,
  EquippedAccessories,
  THEME_ACCENTS,
  ThemeAccentId,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { PlayerAvatarBadge } from './PlayerAvatarBadge';

interface AccessoryShopModalProps {
  open: boolean;
  onClose: () => void;
  avatar: string;
  stars: number;
  ownedIds: string[];
  equipped: EquippedAccessories;
  themeAccent: ThemeAccentId;
  onBuyAndEquip: (item: AccessoryItem) => void;
  onToggleEquip: (item: AccessoryItem) => void;
  onChangeThemeAccent: (id: ThemeAccentId) => void;
}

export const AccessoryShopModal: React.FC<AccessoryShopModalProps> = ({
  open,
  onClose,
  avatar,
  stars,
  ownedIds,
  equipped,
  themeAccent,
  onBuyAndEquip,
  onToggleEquip,
  onChangeThemeAccent,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const accentHex = THEME_ACCENTS.find((t) => t.id === themeAccent)?.hex || '#ff6b5b';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f1b4d]/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        className="nb-card w-full max-w-2xl max-h-[88vh] overflow-y-auto p-5 sm:p-6 space-y-5 animate-pop"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PlayerAvatarBadge
              avatar={avatar}
              equipped={equipped}
              accentHex={accentHex}
              size="md"
            />
            <div>
              <h2 id="shop-title" className="font-display text-2xl font-extrabold">
                Toko Aksesori & Gaya
              </h2>
              <p className="text-sm font-extrabold text-[var(--nb-muted)]">
                Koin Bintangmu: ⭐ {stars}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup toko aksesori"
            className="nb-btn bg-[var(--nb-surface-alt)] text-[var(--nb-ink)] w-10 h-10 flex items-center justify-center font-extrabold"
          >
            ✕
          </button>
        </div>

        {/* Theme Color Switcher */}
        <div className="space-y-2">
          <p className="font-display text-base font-extrabold">Warna Tema Karakter:</p>
          <div className="flex flex-wrap gap-2">
            {THEME_ACCENTS.map((t) => {
              const active = themeAccent === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onChangeThemeAccent(t.id);
                  }}
                  aria-pressed={active}
                  className={`nb-btn px-3 py-1.5 text-xs sm:text-sm font-extrabold text-[#1f1b4d] flex items-center gap-1.5 ${
                    active ? 'ring-4 ring-[#1f1b4d] dark:ring-[#fff6e0]' : ''
                  }`}
                  style={{ backgroundColor: t.hex }}
                >
                  <span>{t.name}</span>
                  {active && <span>✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessories Grid */}
        <div className="space-y-2">
          <p className="font-display text-base font-extrabold">Koleksi Aksesori Avatar:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACCESSORIES.map((item) => {
              const owned = ownedIds.includes(item.id);
              const isEquipped = equipped[item.slot] === item.id;
              const canAfford = stars >= item.price;

              return (
                <div key={item.id} className="nb-card-sm p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl leading-none shrink-0" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-base font-extrabold truncate">
                        {item.name}
                      </div>
                      <p className="text-xs font-semibold text-[var(--nb-muted)] line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        onToggleEquip(item);
                      }}
                      className={`nb-btn px-3 py-2 text-xs font-extrabold shrink-0 text-[#1f1b4d] ${
                        isEquipped ? 'bg-[#3ec7a0]' : 'bg-[#ffc933]'
                      }`}
                    >
                      {isEquipped ? 'Dipakai ✓' : 'Pasang'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        soundEngine.playCoin();
                        onBuyAndEquip(item);
                      }}
                      className="nb-btn px-3 py-2 text-xs font-extrabold shrink-0 bg-[#5aa9ff] text-[#1f1b4d]"
                    >
                      ⭐ {item.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
