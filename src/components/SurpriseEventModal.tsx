import React, { useState } from 'react';
import { Stats, SurpriseEvent } from '../types/game';
import { soundEngine } from '../utils/sound';

interface SurpriseEventModalProps {
  event: SurpriseEvent | null;
  onResolve: (effects: Partial<Stats>, coins: number) => void;
}

export const SurpriseEventModal: React.FC<SurpriseEventModalProps> = ({ event, onResolve }) => {
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  if (!event) return null;

  const picked = pickedIdx !== null ? event.choices[pickedIdx] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f1b4d]/65 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="surprise-title"
        className="nb-card w-full max-w-lg p-6 space-y-4 animate-pop animate-shake"
      >
        <div className="flex items-center gap-3">
          <span className="text-4xl leading-none" aria-hidden="true">
            {event.emoji}
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#ff6b5b] dark:text-[#ffc933]">
              Kejutan Tengah Jalan!
            </p>
            <h2 id="surprise-title" className="font-display text-xl sm:text-2xl font-extrabold">
              {event.title}
            </h2>
          </div>
        </div>

        <p className="text-base font-semibold leading-relaxed">{event.story}</p>

        {!picked ? (
          <div className="space-y-2.5">
            {event.choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  setPickedIdx(idx);
                }}
                className="nb-choice w-full text-left p-3.5 bg-[var(--nb-surface-alt)] font-bold text-sm sm:text-base hover:bg-[#fff0c2] dark:hover:bg-[#2d276b]"
              >
                {ch.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="nb-card-sm p-4 bg-[#e8fbf4] dark:bg-[#1e3d42] space-y-3 animate-pop">
            <p className="font-bold text-base">{picked.outcome}</p>
            <p className="text-sm font-extrabold">Bonus: ⭐ +{picked.coins} Koin Bintang!</p>
            <button
              type="button"
              onClick={() => {
                const { effects, coins } = picked;
                setPickedIdx(null);
                onResolve(effects, coins);
              }}
              className="nb-btn w-full py-2.5 bg-[#ffc933] text-[#1f1b4d] font-display text-lg font-extrabold"
            >
              Lanjutkan Petualangan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
