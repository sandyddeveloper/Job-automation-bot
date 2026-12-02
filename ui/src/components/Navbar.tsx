"use client";

import React, { useState } from "react";
import { 
  Bell, 
  ChevronDown, 
  User as UserIcon, 
  LogOut, 
  LogIn, 
  UserPlus, 
  SlidersHorizontal,
  Sparkles,
  Zap,
  Menu
} from "lucide-react";
import { User } from "@/lib/api";

interface NavbarProps {
  user: User | null;
  activeRole: string;
  onOpenPreferences: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onRefreshJobs: () => void;
  greetingName?: string;
}

export default function Navbar({
  user,
  activeRole,
  onOpenPreferences,
  onOpenAuth,
  onLogout,
  onRefreshJobs,
  greetingName,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const displayName = greetingName || user?.full_name || (user?.email ? user.email.split("@")[0] : "Santhosh");

  return (
    <header className="w-full pt-6 pb-4 px-4 sm:px-6 lg:px-8 bg-transparent">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Greeting & Subtitle */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-['Outfit'] flex items-center gap-2">
            <span>{getGreeting()}, {displayName}</span>
            <Sparkles className="w-5 h-5 text-purple-400 fill-purple-400/20 ml-1" />
          </h1>
          <p className="text-xs sm:text-sm text-[#8a88a6] mt-1 font-medium max-w-xl">
            New opportunities are waiting. Let&apos;s refresh your job feed and find the perfect match for you.
          </p>
        </div>

        {/* Right: Notification Bell & Profile Pill */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="w-10 h-10 rounded-2xl bg-[#120e2a] hover:bg-[#1a143b] border border-[#231b4b] flex items-center justify-center text-[#8a88a6] hover:text-white transition-all shadow-sm relative group"
              title="Notifications"
            >
              <Bell className="w-4 h-4 text-[#8a88a6] group-hover:text-purple-300" />
              {/* Notification red/purple badge dot */}
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-purple-500 ring-2 ring-[#120e2a] animate-pulse" />
            </button>

            {notificationsOpen && (
              <div 
                className="absolute right-0 mt-2 w-72 bg-[#120e2a] border border-[#251e50] rounded-2xl shadow-2xl p-3 z-50 animate-fadeIn"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#211a47] mb-2 px-1">
                  <span className="text-xs font-bold text-white">Notifications</span>
                  <span className="text-[10px] text-purple-400 font-semibold">Real-time</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#191338] border border-[#2b225c]">
                    <p className="font-bold text-white text-[11px]">314 Live Positions Synced</p>
                    <p className="text-[10px] text-[#8a88a6] mt-0.5">LinkedIn, Indeed & ATS scrapers completed.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#191338] border border-[#2b225c]">
                    <p className="font-bold text-purple-300 text-[11px]">85%+ Match Discovered</p>
                    <p className="text-[10px] text-[#8a88a6] mt-0.5">Opportunities matching your target role.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 pl-1 pr-3 py-1 bg-[#120e2a] hover:bg-[#181338] border border-[#231b4b] rounded-full transition-all group shadow-sm"
            >
              {/* User Avatar Circle */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-inner">
                {displayName.charAt(0).toUpperCase()}
              </div>

              {/* Name & Role */}
              <div className="text-left hidden sm:block pr-1">
                <p className="text-xs font-bold text-white leading-tight">
                  {displayName}
                </p>
                <p className="text-[10px] text-[#8a88a6] font-medium leading-tight">
                  Job Seeker
                </p>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-[#8a88a6] group-hover:text-white transition-transform" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 bg-[#120e2a] border border-[#251e50] rounded-2xl shadow-2xl p-2 z-50 animate-fadeIn"
                onClick={() => setDropdownOpen(false)}
              >
                <div className="px-3 py-2.5 border-b border-[#211a47] mb-1">
                  <p className="text-xs font-bold text-white truncate">{displayName}</p>
                  <p className="text-[10px] text-purple-400 font-medium truncate">{user?.email || "Guest Mode"}</p>
                </div>

                {user ? (
                  <>
                    <button
                      onClick={onOpenPreferences}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#c4b5fd] hover:text-white hover:bg-[#1c1540] transition-colors text-left"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400" />
                      <span>Target Role & Goal</span>
                    </button>
                    <button
                      onClick={onLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={onOpenAuth}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-purple-300 hover:text-white hover:bg-[#20184a] transition-colors text-left"
                  >
                    <LogIn className="w-3.5 h-3.5 text-purple-400" />
                    <span>Sign In / Register</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
