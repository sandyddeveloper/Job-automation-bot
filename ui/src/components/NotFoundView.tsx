"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";

interface NotFoundViewProps {
  onGoHome: () => void;
}

export default function NotFoundView({ onGoHome }: NotFoundViewProps) {
  return (
    <div className="w-full min-h-[70vh] flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Floating Astronaut Vector Graphic */}
      <div className="w-48 h-48 sm:w-56 sm:h-56 relative mb-4 animate-bounce duration-1000">
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Glowing purple planetary disc */}
          <ellipse cx="100" cy="165" rx="55" ry="14" fill="#3b1d7d" opacity="0.6" />
          
          {/* Flag */}
          <line x1="145" y1="110" x2="145" y2="165" stroke="#7c3aed" strokeWidth="2.5" />
          <polygon points="145,110 170,120 145,130" fill="#a855f7" />
          
          {/* Astronaut Body */}
          <ellipse cx="100" cy="115" rx="22" ry="26" fill="#e2e8f0" />
          {/* Backpack */}
          <rect x="74" y="98" width="10" height="30" rx="4" fill="#94a3b8" />
          <rect x="116" y="98" width="10" height="30" rx="4" fill="#94a3b8" />
          
          {/* Astronaut Head / Helmet */}
          <circle cx="100" cy="80" r="24" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
          {/* Visor with purple/cyan reflection */}
          <ellipse cx="100" cy="80" rx="17" ry="13" fill="#0f0c29" />
          <ellipse cx="98" cy="78" rx="14" ry="9" fill="url(#visor-grad)" />
          <circle cx="94" cy="75" r="2.5" fill="#ffffff" opacity="0.8" />
          
          {/* Chest Control Box */}
          <rect x="92" y="108" width="16" height="12" rx="3" fill="#64748b" />
          <circle cx="96" cy="114" r="2" fill="#38bdf8" />
          <circle cx="104" cy="114" r="2" fill="#ec4899" />
          
          {/* Arms */}
          <path d="M80 102 C70 105, 68 120, 76 128" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
          <path d="M120 102 C130 105, 132 120, 124 128" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
          
          {/* Legs */}
          <path d="M90 138 C88 148, 85 158, 88 162" stroke="#e2e8f0" strokeWidth="9" strokeLinecap="round" />
          <path d="M110 138 C112 148, 115 158, 112 162" stroke="#e2e8f0" strokeWidth="9" strokeLinecap="round" />
          
          {/* Boots */}
          <ellipse cx="86" cy="164" rx="8" ry="4" fill="#94a3b8" />
          <ellipse cx="114" cy="164" rx="8" ry="4" fill="#94a3b8" />
          
          <defs>
            <linearGradient id="visor-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Large 404 Heading */}
      <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight font-['Outfit'] drop-shadow-[0_0_25px_rgba(168,85,247,0.5)]">
        404
      </h1>

      {/* Subtitle */}
      <h2 className="text-lg sm:text-xl font-bold text-white mt-2 font-['Outfit']">
        Oops! Page Not Found
      </h2>
      <p className="text-xs sm:text-sm text-[#8a88a6] mt-1 max-w-sm">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>

      {/* Action Button */}
      <button
        onClick={onGoHome}
        className="mt-6 flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-900/40 hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Go Back Home</span>
      </button>
    </div>
  );
}
