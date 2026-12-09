import React from 'react';

const COLORS = ['#ff6b5b', '#ffc933', '#3ec7a0', '#5aa9ff', '#9b7bff'];

const PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: ((i * 37) % 94) + 3,
  delay: ((i * 13) % 45) / 100,
  color: COLORS[i % COLORS.length],
  size: i % 3 === 0 ? 12 : 9,
}));

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      aria-hidden="true"
    >
      {PIECES.map((p) => (
        <span
          key={p.id}
          className="confetti-piece absolute top-0 rounded-sm border-2 border-[#1f1b4d]"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};
