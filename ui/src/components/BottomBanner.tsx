"use client";

import React from "react";

export default function BottomBanner() {
  return (
    <div className="w-full rounded-2xl bg-[#0b081e] border border-[#1d173d] p-5 sm:p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute left-0 bottom-0 w-48 h-48 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Left: Modern Vector Illustration of Developer with Laptop */}
      <div className="flex items-center gap-6 relative z-10">
        <div className="w-32 h-20 sm:w-40 sm:h-24 flex-shrink-0 relative">
          <svg viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            {/* Ambient desk circle */}
            <circle cx="50" cy="50" r="38" fill="#18123b" />
            
            {/* Desk Surface */}
            <rect x="10" y="75" width="130" height="3" rx="1.5" fill="#2d225c" />
            
            {/* Plant */}
            <path d="M125 75 L127 63 L137 63 L139 75 Z" fill="#211a47" />
            <path d="M132 63 C130 50, 122 45, 120 42 C125 48, 131 52, 132 63 Z" fill="#4c329b" />
            <path d="M133 63 C136 52, 144 48, 147 46 C143 51, 136 55, 133 63 Z" fill="#6d42c7" />
            <path d="M132 63 C132 50, 132 42, 134 38 C135 44, 134 52, 132 63 Z" fill="#8b5cf6" />
            
            {/* Laptop Base & Screen */}
            <path d="M52 75 L92 75 L90 73 L54 73 Z" fill="#3c2f70" />
            <path d="M62 73 L78 52 L94 54 L78 73 Z" fill="#1c163a" stroke="#483785" strokeWidth="1.5" />
            <path d="M64 71 L77 54 L91 56 L77 71 Z" fill="#0d0920" />
            {/* Glowing screen light */}
            <polygon points="65,70 76,55 89,57 76,70" fill="url(#screen-glow)" opacity="0.8" />
            
            {/* Person Head & Hair */}
            <circle cx="48" cy="36" r="9" fill="#ffd1b3" />
            <path d="M42 34 C42 27, 49 26, 54 28 C57 30, 58 35, 57 37 C54 36, 50 36, 46 39 Z" fill="#1c1335" />
            {/* Ponytail / hair back */}
            <path d="M40 33 C36 34, 34 38, 35 42 C38 41, 40 38, 41 35 Z" fill="#1c1335" />
            
            {/* Person Torso (Purple Hoodie) */}
            <path d="M38 46 C41 44, 52 44, 58 46 L62 65 L36 65 Z" fill="#5835c2" />
            {/* Arms typing on laptop */}
            <path d="M48 53 L62 64 L72 65 L68 67 L58 66 L45 57 Z" fill="#43269c" />
            <circle cx="70" cy="65" r="2.5" fill="#ffd1b3" />
            
            {/* Floating screen message bubbles */}
            <rect x="75" y="24" width="22" height="10" rx="3" fill="#6d3be4" />
            <rect x="78" y="27" width="12" height="1.5" rx="0.75" fill="#ffffff" />
            <rect x="78" y="30" width="8" height="1.5" rx="0.75" fill="#c4b5fd" />
            
            <rect x="94" y="32" width="20" height="9" rx="3" fill="#44258f" />
            <rect x="97" y="35" width="11" height="1.5" rx="0.75" fill="#ffffff" />
            
            <defs>
              <linearGradient id="screen-glow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Center Text Message */}
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight font-['Outfit']">
            Your next opportunity is just a refresh away.
          </h3>
          <p className="text-xs text-[#8a88a6] mt-0.5 font-medium">
            Stay updated. Stay ahead.
          </p>
        </div>
      </div>

      {/* Right: Signature Brand Script */}
      <div className="relative z-10 self-end md:self-center pr-2">
        <span 
          style={{
            fontFamily: "Brush Script MT, 'Segoe Script', 'Caveat', cursive",
            fontSize: "2.1rem",
            transform: "rotate(-6deg)",
            display: "inline-block",
            textShadow: "0 0 15px rgba(168,85,247,0.6)"
          }}
          className="text-purple-400 font-bold select-none tracking-wide"
        >
          NextHire
        </span>
      </div>
    </div>
  );
}
