import React from "react";
import { Download, ShieldCheck, Sparkles } from "lucide-react";

export default function AppDownloadSection() {
  return (
    <section
      id="download-app"
      className="py-12 sm:py-20 px-3.5 sm:px-6 max-w-6xl mx-auto border-t border-white/10 font-sans"
    >
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#101014] border border-[#ccff00]/35 p-6 sm:p-10 shadow-[0_0_40px_rgba(204,255,0,0.1)]">
        {/* Neon Glow Accents */}
        <div className="pointer-events-none -right-20 -top-20 h-64 w-64 rounded-full bg-[#ccff00]/12 blur-3xl absolute" />
        <div className="pointer-events-none -left-24 -bottom-24 h-56 w-56 rounded-full bg-[#ccff00]/8 blur-3xl absolute" />

        <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
          {/* Left Content + Favicon App Badge */}
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Favicon App Icon Preview */}
              <div className="flex items-center gap-2 rounded-xl border border-[#ccff00]/40 bg-[#0a0a0c] px-2.5 py-1.5 shadow-[0_0_15px_rgba(204,255,0,0.15)]">
                <img
                  src="/favicon.ico"
                  alt="Stranger's Gaming Cafe Icon"
                  className="h-5 w-5 rounded-md object-contain"
                />
                <span className="text-[10px] sm:text-xs font-mono font-bold text-white tracking-wide">
                  STRANGER&apos;S APP 🤖
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ccff00]/35 bg-[#ccff00]/10 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-[#ccff00]">
                <Sparkles className="h-3 w-3 text-[#ccff00]" />
                <span>ANDROID APK READY ⚡</span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight font-orbitron text-white leading-tight">
              LEVEL UP YOUR BOOKINGS WITH{" "}
              <span className="text-[#ccff00] drop-shadow-[0_0_15px_rgba(204,255,0,0.35)]">
                ANDROID APP 🎮
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-mono">
              PS5, PC &amp; Racing Simulator slots turant book karein, live slot availability check karein, aur smooth full-screen gaming experience paayein 📱🔥.
            </p>

            {/* Quick Feature Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono text-zinc-300">
              <span className="rounded-lg border border-white/10 bg-[#181922] px-2.5 py-1">
                ⚡ Instant Slot Booking
              </span>
              <span className="rounded-lg border border-white/10 bg-[#181922] px-2.5 py-1">
                🖥️ Fullscreen Mode
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#ccff00]/25 bg-[#ccff00]/5 px-2.5 py-1 text-[#ccff00]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>Verified .APK</span>
              </span>
            </div>
          </div>

          {/* Right CTA Button */}
          <div className="w-full lg:w-auto shrink-0">
            <a
              href="/strangers-gaming-cafe.apk"
              download="strangers-gaming-cafe.apk"
              rel="noopener noreferrer"
              className="group inline-flex w-full lg:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#ccff00] hover:bg-[#b8e600] px-6 py-4 text-xs font-black uppercase tracking-widest font-orbitron text-black shadow-[0_0_25px_rgba(204,255,0,0.4)] transition-all active:scale-95"
            >
              <Download className="h-4 w-4 stroke-[2.5] transition-transform group-hover:translate-y-0.5" />
              <span>DOWNLOAD APP 📲</span>
            </a>
            <p className="mt-2 text-center lg:text-right text-[10px] font-mono text-zinc-500">
              Direct Android Installer • Free
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}