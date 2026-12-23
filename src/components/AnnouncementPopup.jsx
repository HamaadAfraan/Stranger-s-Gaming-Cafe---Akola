import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import tournamentPoster from '../assets/fc26-tournament-popup.png';

export const AnnouncementPopup = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10050] bg-black/35 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Season 1 FC 26 Tournament Announcement"
    >
      <div
        className="relative w-full max-w-[330px] sm:max-w-[370px] md:max-w-[400px] max-h-[84vh] bg-[#101014]/95 border border-[#ccff00]/50 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(204,255,0,0.25)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Corner Cross (X) Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute top-2.5 right-2.5 z-20 w-9 h-9 rounded-full bg-black/85 text-white border border-white/25 hover:bg-[#ccff00] hover:text-black hover:border-[#ccff00] flex items-center justify-center transition cursor-pointer shadow-lg"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Compact Full Poster Image */}
        <div className="flex-1 min-h-0 bg-[#0a0a0c] flex items-center justify-center p-2">
          <img
            src={tournamentPoster}
            alt="Stranger's Gaming Cafe - Season 1 FC 26 Tournament"
            className="max-h-[62vh] sm:max-h-[66vh] w-auto max-w-full object-contain block rounded-xl"
          />
        </div>

        {/* Footer: Only Continue */}
        <div className="p-2.5 bg-[#101014] border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#ccff00] hover:bg-[#b8e600] text-black font-orbitron font-black text-xs uppercase tracking-wider cursor-pointer transition"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementPopup;