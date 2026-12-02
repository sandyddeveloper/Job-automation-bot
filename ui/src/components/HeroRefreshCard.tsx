"use client";

import React, { useState } from "react";
import { 
  RefreshCw, 
  ArrowRight, 
  Users, 
  Heart, 
  Sparkles 
} from "lucide-react";

interface HeroRefreshCardProps {
  onRefresh: () => Promise<void> | void;
  isLoading?: boolean;
}

export default function HeroRefreshCard({
  onRefresh,
  isLoading = false,
}: HeroRefreshCardProps) {
  const [internalSpin, setInternalSpin] = useState(false);

  const handleRefreshClick = async () => {
    setInternalSpin(true);
    try {
      await onRefresh();
    } finally {
      setTimeout(() => setInternalSpin(false), 800);
    }
  };

  const isSpinning = isLoading || internalSpin;

  return (
    <div className="w-full rounded-3xl bg-gradient-to-r from-[#170e3d] via-[#120a32] to-[#1a0f44] border border-[#2e206b] p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden group">
      {/* Background ambient lighting glows */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-60 h-60 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
        {/* Left Side: Circular Neon Graphic + Heading & Refresh Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Circular Neon Pulsing / Spinning Graphic */}
          <div className="relative flex-shrink-0">
            {/* Outer neon glow ring */}
            <div className={`w-24 h-24 rounded-full border-2 border-purple-500/50 flex items-center justify-center relative shadow-[0_0_35px_rgba(168,85,247,0.4)] ${isSpinning ? "animate-spin" : ""}`}>
              {/* Inner glowing orbit dots */}
              <div className="w-20 h-20 rounded-full border border-dashed border-purple-400/40 flex items-center justify-center bg-gradient-to-tr from-[#1b104a] to-[#251663]">
                <RefreshCw className={`w-9 h-9 text-purple-300 transition-transform ${isSpinning ? "animate-spin" : ""}`} />
              </div>
            </div>
            {/* Ambient radial blur behind circle */}
            <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-xl -z-10" />
          </div>

          {/* Heading and Action */}
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-['Outfit']">
              Refresh
            </h2>
            <p className="text-xs sm:text-sm text-[#9f9cc4] mt-1 font-medium">
              Get the latest jobs, tailored just for you.
            </p>

            {/* Glowing Pill Button */}
            <button
              onClick={handleRefreshClick}
              disabled={isSpinning}
              className="mt-4 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#6939e6] via-[#7c3aed] to-[#8b5cf6] hover:from-[#7340f0] hover:to-[#9333ea] text-white text-xs sm:text-sm font-bold shadow-[0_0_25px_rgba(124,58,237,0.6)] hover:shadow-[0_0_35px_rgba(139,92,246,0.85)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer disabled:opacity-70"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`} />
              <span>Refresh Now</span>
              <ArrowRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Side: 3 Vertical Feature Highlights */}
        <div className="flex flex-col gap-3.5 border-t md:border-t-0 md:border-l border-[#291e5c] pt-5 md:pt-0 md:pl-8">
          {/* Item 1 */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1b1342] border border-[#30236e] flex items-center justify-center text-purple-300 flex-shrink-0">
              <Users className="w-4 h-4 text-purple-300" />
            </div>
            <div>
              <p className="text-xs font-bold text-white leading-tight">
                Latest Job Listings
              </p>
              <p className="text-[10px] text-[#8a88a6] leading-tight mt-0.5">
                Real-time updates
              </p>
            </div>
          </div>

          {/* Item 2 */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1b1342] border border-[#30236e] flex items-center justify-center text-purple-300 flex-shrink-0">
              <Heart className="w-4 h-4 text-purple-300" />
            </div>
            <div>
              <p className="text-xs font-bold text-white leading-tight">
                Better Matches
              </p>
              <p className="text-[10px] text-[#8a88a6] leading-tight mt-0.5">
                Based on your skills
              </p>
            </div>
          </div>

          {/* Item 3 */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1b1342] border border-[#30236e] flex items-center justify-center text-purple-300 flex-shrink-0">
              <Sparkles className="w-4 h-4 text-purple-300" />
            </div>
            <div>
              <p className="text-xs font-bold text-white leading-tight">
                More Opportunities
              </p>
              <p className="text-[10px] text-[#8a88a6] leading-tight mt-0.5">
                Don&apos;t miss out!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
