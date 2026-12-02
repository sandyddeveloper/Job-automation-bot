"use client";

import React from "react";
import { 
  Home, 
  Search, 
  Bookmark, 
  FileText, 
  User as UserIcon, 
  Settings, 
  Sparkles,
  Zap
} from "lucide-react";

export type NavTab = "home" | "jobs" | "saved" | "applications" | "profile" | "settings";

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  savedCount?: number;
  appliedCount?: number;
}

export default function Sidebar({
  currentTab,
  onTabChange,
  savedCount = 0,
  appliedCount = 0,
}: SidebarProps) {
  const navItems = [
    {
      id: "home" as NavTab,
      label: "Home",
      icon: Home,
    },
    {
      id: "jobs" as NavTab,
      label: "Jobs",
      icon: Search,
    },
    {
      id: "saved" as NavTab,
      label: "Saved",
      icon: Bookmark,
      badge: savedCount > 0 ? savedCount : undefined,
    },
    {
      id: "applications" as NavTab,
      label: "Applications",
      icon: FileText,
      badge: appliedCount > 0 ? appliedCount : undefined,
    },
    {
      id: "profile" as NavTab,
      label: "Profile",
      icon: UserIcon,
    },
    {
      id: "settings" as NavTab,
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <>
    <aside 
      style={{ width: "230px", minWidth: "230px", flexShrink: 0 }}
      className="hidden lg:flex flex-col justify-between border-r border-[#1a1638] bg-[#070611] p-5 sticky top-0 h-screen z-30 select-none overflow-hidden"
    >
      {/* Ambient background glow at bottom */}
      <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-purple-700/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header & Brand */}
      <div className="space-y-8 relative z-10">
        {/* NextHire Logo */}
        <div className="flex items-center gap-2.5 px-1 pt-1 cursor-pointer" onClick={() => onTabChange("home")}>
          {/* Multi-shade lightning bolt badge */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 p-0.5 shadow-md shadow-purple-600/30 flex items-center justify-center flex-shrink-0">
            <div className="w-full h-full bg-[#0a071a] rounded-[10px] flex items-center justify-center">
              <Zap className="w-4 h-4 text-purple-400 fill-purple-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="text-lg font-black tracking-tight text-white font-['Outfit']">
                Next<span className="text-[#a855f7]">Hire</span>
              </span>
              <Sparkles className="w-3 h-3 text-purple-400 fill-purple-400/20" />
            </div>
            <p className="text-[10px] font-medium text-[#7d7a9b] tracking-wide">
              Refresh Your Career
            </p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-200 text-left font-medium text-xs group ${
                  isActive
                    ? "bg-gradient-to-r from-[#442c8d] to-[#341d74] text-white shadow-lg shadow-purple-950/50 border border-purple-500/30 font-semibold"
                    : "text-[#8a88a6] hover:text-white hover:bg-[#130f2c]/60"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon className={`w-4 h-4 transition-colors ${
                    isActive ? "text-purple-300" : "text-[#7a7898] group-hover:text-purple-300"
                  }`} />
                  <span className="tracking-wide">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                    isActive 
                      ? "bg-white/20 text-white" 
                      : "bg-[#181335] text-purple-300 border border-[#27204f]"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Inspiration Footer (Aligned with Nav Menu Items) */}
      <div className="relative z-10 px-3.5 pb-2 space-y-3">
        <div className="text-xs sm:text-[13px] leading-snug font-medium text-[#8a88a6]">
          <p>Better</p>
          <p className="text-white font-bold text-sm">Opportunities</p>
          <p>Are Just a</p>
          <p>Refresh Away</p>
        </div>
        <div>
          <svg 
            className="w-4 h-4 text-[#a855f7] drop-shadow-[0_0_8px_rgba(168,85,247,0.85)]" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
          </svg>
        </div>
      </div>
    </aside>

    {/* Screen 11: Mobile Bottom Navigation Bar */}
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090717]/95 backdrop-blur-lg border-t border-[#1e173d] px-3 py-2 flex items-center justify-around select-none">
      {navItems.slice(0, 5).map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all ${
              isActive
                ? "text-purple-400 font-bold"
                : "text-[#7a7898] hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
    </>
  );
}
