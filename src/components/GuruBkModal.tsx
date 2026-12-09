import React, { useEffect } from 'react';

interface GuruBkModalProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  playerName: string;
}

export const GuruBkFloatingAndDialog: React.FC<GuruBkModalProps> = ({
  open,
  onOpen,
  onClose,
  playerName,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="nb-btn bg-[#9b7bff] text-[#1f1b4d] px-4 py-2.5 sm:px-5 sm:py-3 font-display text-sm sm:text-base font-extrabold min-h-[44px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffc933]"
        >
          💬 Butuh bicara? Hubungi Guru BK
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f1b4d]/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bk-dialog-title"
            className="nb-card w-full max-w-lg p-6 sm:p-7 space-y-4 animate-pop"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="bk-dialog-title" className="font-display text-2xl font-extrabold">
                💬 Ruang Aman untuk Bercerita
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog bimbingan konseling"
                className="nb-btn bg-[var(--nb-surface-alt)] text-[var(--nb-ink)] w-10 h-10 flex items-center justify-center font-extrabold text-lg shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-base leading-relaxed font-semibold">
              <p>
                Hai{playerName ? ` ${playerName}` : ''}, kalau saat ini kamu sedang merasa
                kewalahan, cemas, menghadapi perundungan, atau bingung soal pilihan masa depan—kamu
                tidak harus memikulnya sendirian.
              </p>
              <div className="nb-card-sm p-4 space-y-2 text-sm sm:text-base">
                <p className="font-extrabold">Orang-orang yang siap mendengarkanmu:</p>
                <ul className="list-disc list-inside space-y-1 text-[var(--nb-muted)]">
                  <li>
                    <strong>Guru BK di sekolahmu</strong> — Ruang BK adalah tempat aman untuk
                    bercerita tanpa dihakimi, dan privasimu dijaga.
                  </li>
                  <li>
                    <strong>Wali kelas atau guru tepercaya</strong> — Mereka bisa membantumu
                    mencari jalan keluar jika ada kendala belajar atau pertemanan.
                  </li>
                  <li>
                    <strong>Orang tua, kakak, atau orang dewasa tepercaya</strong> di rumah agar kamu
                    mendapat dukungan langsung.
                  </li>
                </ul>
              </div>
              <p className="text-sm text-[var(--nb-muted)]">
                Untuk dukungan konseling cepat di luar jam sekolah, tersedia juga layanan konseling
                psikologi <strong>SEJIWA di 119 (ekstensi 8)</strong>.
              </p>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="nb-btn bg-[#3ec7a0] text-[#1f1b4d] px-6 py-3 font-display text-lg font-extrabold min-h-[48px]"
              >
                Terima kasih, aku mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
