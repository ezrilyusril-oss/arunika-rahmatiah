import React from 'react';
import { ACCESSORIES, EquippedAccessories } from '../types/game';

interface PlayerAvatarBadgeProps {
  avatar: string;
  equipped: EquippedAccessories;
  accentHex: string;
  size?: 'sm' | 'md' | 'lg';
  walking?: boolean;
  className?: string;
}

export const PlayerAvatarBadge: React.FC<PlayerAvatarBadgeProps> = ({
  avatar,
  equipped,
  accentHex,
  size = 'md',
  walking = false,
  className = '',
}) => {
  const hat = ACCESSORIES.find((a) => a.id === equipped.hat);
  const glasses = ACCESSORIES.find((a) => a.id === equipped.glasses);
  const bag = ACCESSORIES.find((a) => a.id === equipped.bag);
  const sticker = ACCESSORIES.find((a) => a.id === equipped.sticker);

  const dims =
    size === 'sm'
      ? 'w-11 h-11 text-2xl rounded-[14px]'
      : size === 'lg'
      ? 'w-24 h-24 text-5xl rounded-[22px]'
      : 'w-16 h-16 text-4xl rounded-[18px]';

  const accSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div
      className={`relative inline-flex items-center justify-center border-[3px] border-[var(--nb-border)] select-none shrink-0 ${dims} ${
        walking ? 'animate-walk' : ''
      } ${className}`}
      style={{ backgroundColor: accentHex }}
      aria-hidden="true"
    >
      <span className="leading-none">{avatar}</span>
      {hat && (
        <span
          className={`absolute -top-3 left-1/2 -translate-x-1/2 leading-none drop-shadow ${accSize}`}
        >
          {hat.emoji}
        </span>
      )}
      {glasses && (
        <span
          className={`absolute -bottom-1.5 -left-1.5 leading-none bg-[var(--nb-surface)] rounded-full px-0.5 border-2 border-[var(--nb-border)] ${accSize}`}
        >
          {glasses.emoji}
        </span>
      )}
      {bag && (
        <span
          className={`absolute -bottom-1.5 -right-1.5 leading-none bg-[var(--nb-surface)] rounded-full px-0.5 border-2 border-[var(--nb-border)] ${accSize}`}
        >
          {bag.emoji}
        </span>
      )}
      {sticker && (
        <span className={`absolute -top-1.5 -right-2 leading-none ${accSize}`}>
          {sticker.emoji}
        </span>
      )}
    </div>
  );
};
