"use client";

import { Download, Smartphone, ShieldCheck } from "lucide-react";

export default function AppDownloadSection() {
  return (
    <section className="w-full border-t border-zinc-800/80 bg-zinc-950 px-4 py-12">
      <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 p-6 sm:p-10 shadow-xl">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          {/* Left Content */}
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-400">
              <Smartphone className="h-3.5 w-3.5" />
              <span>OFFICIAL ANDROID APP</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Book Slots Faster with Our Android App
            </h2>

            <p className="text-sm text-zinc-400 sm:text-base">
              Install the Stranger&apos;s Gaming Cafe app for instant PS5, PC &amp; Racing Simulator bookings, live availability, and full-screen experience.
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-zinc-500">
              <ShieldCheck className="h-4 w-4 text-lime-400" />
              <span>Verified Android Package (.APK) • Direct Download</span>
            </div>
          </div>

          {/* Right CTA Button */}
          <div className="w-full md:w-auto">
            <a
              href="/strangers-gaming-cafe.apk"
              download="Stranger's Gaming Cafe.apk"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-lime-400 px-6 py-3.5 text-sm font-bold text-black transition hover:bg-lime-300 active:scale-[0.99] md:w-auto"
            >
              <Download className="h-5 w-5" />
              <span>Download Android App</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}