import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import winnerImg from '../assets/winner.png';
 
const CHAMPIONS_DATA = [
  {
    id: 'season-1-fc26',
    season: 'SEASON 1',
    badge: 'FC 26 CHAMPION',
    tournament: 'Season 1 FC 26 Knockout',
    winnerName: 'Upcoming Winner!',
    photo: winnerImg,
    prize: '₹1000 Cash + Trophy',
    date: '8 January 2027',
    desc: "1v1 PS5 knockout tournament winner at Stranger's Gaming Cafe, Bill Mart Mall, Akola.",
  },
];

export const HallOfFame = () => {
  const [activeWinner, setActiveWinner] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const length = CHAMPIONS_DATA.length;

  const handleNext = () => {
    if (length <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % length);
  };

  const handlePrev = () => {
    if (length <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + length) % length);
  };

  useEffect(() => {
    if (isPaused || length <= 1) return;
    const interval = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % length);
    }, 3500);
    return () => clearInterval(interval);
  }, [isPaused, length]);

  const getCardIndex = (offset) => {
    if (length === 0) return 0;
    return (currentIndex + offset + length) % length;
  };

  return (
    <section
      id="hall-of-fame"
      className="py-16 sm:py-24 px-3.5 sm:px-6 max-w-7xl mx-auto font-sans border-t border-white/15 bg-[#0a0a0c] text-white overflow-hidden"
    >
      {/* Header */}
      <div className="text-center mb-10 sm:mb-14">
        <span className="bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30 text-[10px] sm:text-xs font-black px-3.5 py-1.5 rounded-full uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 font-mono shadow-[0_0_12px_rgba(204,255,0,0.15)]">
          <Trophy className="w-3.5 h-3.5" /> PERMANENT WALL OF CHAMPIONS
        </span>
        <h2 className="text-2xl sm:text-5xl font-black uppercase tracking-tight font-orbitron text-white mt-1">
          HALL OF <span className="text-[#ccff00] drop-shadow-[0_0_15px_rgba(204,255,0,0.3)]">FAME</span>
        </h2>
        <p className="text-gray-400 text-xs sm:text-sm max-w-2xl mx-auto mt-2 font-mono">
          Every tournament winner at Stranger&apos;s Gaming Cafe stays immortalized here forever.
        </p>
      </div>

      {/* 3D Coverflow Stage */}
      <div
        className="relative max-w-6xl mx-auto py-6 px-2 flex flex-col items-center justify-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 sm:left-6 top-[42%] -translate-y-1/2 z-40 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-black/90 backdrop-blur-md text-white border-2 border-white/20 rounded-full hover:bg-[#ccff00] hover:text-black hover:border-[#ccff00] transition-all cursor-pointer shadow-2xl"
              aria-label="Previous champion"
            >
              <ChevronLeft className="w-7 h-7 sm:w-8 sm:h-8" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 sm:right-6 top-[42%] -translate-y-1/2 z-40 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-black/90 backdrop-blur-md text-white border-2 border-white/20 rounded-full hover:bg-[#ccff00] hover:text-black hover:border-[#ccff00] transition-all cursor-pointer shadow-2xl"
              aria-label="Next champion"
            >
              <ChevronRight className="w-7 h-7 sm:w-8 sm:h-8" />
            </button>
          </>
        )}

        <div
          className="relative w-full h-[460px] sm:h-[540px] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
          style={{ perspective: '1500px' }}
        >
          <motion.div
            className="relative w-full h-full flex items-center justify-center"
            drag={length > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.9}
            onDragEnd={(_, info) => {
              const swipePower = info.offset.x * info.velocity.x;
              if (swipePower < -200 || info.offset.x < -40) {
                handleNext();
              } else if (swipePower > 200 || info.offset.x > 40) {
                handlePrev();
              }
            }}
          >
            {(length === 1 ? [0] : [-1, 0, 1]).map((offset) => {
              const itemIndex = getCardIndex(offset);
              const item = CHAMPIONS_DATA[itemIndex];
              const isCenter = offset === 0;

              return (
                <motion.div
                  key={`${item.id}-${offset}`}
                  initial={{ opacity: 0, x: direction > 0 ? 120 : -120, scale: 0.85 }}
                  animate={{
                    x: length === 1 ? 0 : offset * (window.innerWidth < 640 ? 280 : 440),
                    scale: isCenter ? 1 : 0.82,
                    rotateY: length === 1 ? 0 : offset * -30,
                    opacity: isCenter ? 1 : 0.35,
                    zIndex: isCenter ? 30 : 10,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 280,
                    damping: 24,
                  }}
                  onClick={() => {
                    if (!isCenter) {
                      setDirection(offset > 0 ? 1 : -1);
                      setCurrentIndex(itemIndex);
                    } else {
                      setActiveWinner(item);
                    }
                  }}
                  className={`absolute w-[320px] sm:w-[480px] bg-[#101014] border rounded-3xl sm:rounded-[2.5rem] overflow-hidden shadow-2xl select-none ${
                    isCenter
                      ? 'border-[#ccff00]/90 shadow-[0_0_65px_rgba(204,255,0,0.35)] cursor-pointer'
                      : 'border-white/10 hover:opacity-60 cursor-pointer'
                  }`}
                >
                  <div className="relative h-[270px] sm:h-[340px] overflow-hidden bg-zinc-900 flex items-center justify-center">
                    <span className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 z-20 bg-black/85 backdrop-blur-md text-[#ccff00] border border-[#ccff00]/40 text-[10px] sm:text-xs font-bold px-3.5 py-1.5 rounded-xl uppercase tracking-wider font-mono shadow-lg">
                      {item.badge}
                    </span>

                    <img
                      src={item.photo}
                      alt={`${item.winnerName} - ${item.tournament}`}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </div>

                  <div className="p-5 sm:p-7 bg-[#101014]">
                    <div className="text-[11px] text-[#ccff00] font-mono uppercase font-bold">
                      {item.season} • {item.tournament}
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black font-orbitron text-white line-clamp-1 mt-1">
                      {item.winnerName}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 font-mono">
                      {item.prize} • {item.date}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Dots Indicator */}
        {length > 1 && (
          <div className="flex items-center justify-center gap-2.5 mt-6">
            {CHAMPIONS_DATA.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setDirection(idx > currentIndex ? 1 : -1);
                  setCurrentIndex(idx);
                }}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx ? 'w-10 bg-[#ccff00]' : 'w-2.5 bg-zinc-700 hover:bg-zinc-500'
                }`}
                aria-label={`Go to champion ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Winner Details Modal (GalleryExperience style) */}
      {activeWinner && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-sans"
          onClick={() => setActiveWinner(null)}
        >
          <div
            className="bg-[#101014] border border-[#ccff00]/40 rounded-2xl max-w-xl w-full overflow-hidden shadow-[0_0_30px_rgba(204,255,0,0.2)] max-h-[90vh] flex flex-col relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveWinner(null)}
              className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-11 h-11 flex items-center justify-center bg-black/90 backdrop-blur-md text-white border-2 border-white/30 rounded-full hover:bg-[#ccff00] hover:text-black hover:border-[#ccff00] transition-all cursor-pointer z-50 shadow-2xl text-lg font-black"
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="relative h-64 sm:h-96 w-full shrink-0 bg-black flex items-center justify-center">
              <img
                src={activeWinner.photo}
                alt={activeWinner.winnerName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-4 overflow-y-auto">
              <div>
                <span className="bg-[#ccff00]/10 border border-[#ccff00]/30 text-[#ccff00] text-[10px] font-bold px-2.5 py-0.5 rounded font-mono uppercase">
                  {activeWinner.badge}
                </span>
                <h3 className="text-lg sm:text-2xl font-black text-white font-orbitron mt-2">
                  {activeWinner.winnerName}
                </h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  {activeWinner.season} • {activeWinner.tournament} • {activeWinner.date}
                </p>
              </div>

              <div className="bg-[#0a0a0c] p-3.5 rounded-xl border border-white/5 space-y-1.5 font-mono">
                <h4 className="text-[10px] sm:text-[11px] font-mono uppercase text-gray-400">Highlight Info:</h4>
                <div className="text-xs text-[#ccff00] font-bold">Prize: {activeWinner.prize}</div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{activeWinner.desc}</p>
              </div>

              <button
                type="button"
                onClick={() => setActiveWinner(null)}
                className="w-full py-3 bg-[#ccff00] hover:bg-[#b8e600] text-black font-black text-xs uppercase tracking-widest rounded-xl transition cursor-pointer font-orbitron shadow-lg shadow-[#ccff00]/20"
              >
                Close Showcase
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default HallOfFame;