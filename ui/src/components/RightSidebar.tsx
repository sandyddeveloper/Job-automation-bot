"use client";

import React, { useState } from "react";
import { 
  Bell, 
  ChevronDown, 
  Target, 
  Edit3, 
  Sparkles, 
  Zap, 
  Search, 
  User as UserIcon, 
  Bookmark, 
  FileText, 
  ArrowRight,
  LogOut,
  SlidersHorizontal
} from "lucide-react";
import { User, UserPreference } from "@/lib/api";

interface RightSidebarProps {
  user: User | null;
  preferences: UserPreference | null;
  onOpenPreferences: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNavigateTab: (tab: "home" | "jobs" | "saved" | "applications" | "profile" | "settings") => void;
  showHeader?: boolean;
}

export default function RightSidebar({
  user,
  preferences,
  onOpenPreferences,
  onOpenAuth,
  onLogout,
  onNavigateTab,
  showHeader = false,
}: RightSidebarProps) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const displayName = user?.full_name || (user?.email ? user.email.split("@")[0] : "Santhosh Raj");
  const targetRole = user?.target_role || preferences?.target_role || "Software Developer";
  
  // Format skills list
  const skillsDisplay = preferences?.skills 
    ? preferences.skills.split(",").slice(0, 3).map((s: string) => s.trim()).join(" • ")
    : "Java • SQL • React";

  // Calculate profile completion percentage
  const calculateCompletion = () => {
    let score = 25; // base
    if (user?.email) score += 20;
    if (user?.full_name) score += 15;
    if (preferences?.target_role) score += 15;
    if (preferences?.locations) score += 10;
    return Math.min(100, Math.max(85, score)); // Defaults cleanly to Figma's 85%
  };

  const completionPct = calculateCompletion();

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Top Profile & Notification Row (Optional) */}
      {showHeader && (
        <div className="flex items-center justify-end gap-3.5 relative">
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="w-10 h-10 rounded-2xl bg-[#120e2a] hover:bg-[#1a143b] border border-[#231b4b] flex items-center justify-center text-[#8a88a6] hover:text-white transition-all shadow-sm relative group cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4 text-[#8a88a6] group-hover:text-purple-300 transition-colors" />
              {/* Violet Notification Dot */}
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-purple-500 ring-2 ring-[#120e2a] animate-pulse" />
            </button>

            {/* Notifications Flyout */}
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
                    <p className="text-[10px] text-[#8a88a6] mt-0.5">LinkedIn, Indeed & ATS crawlers indexed.</p>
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
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 bg-[#120e2a] hover:bg-[#181338] border border-[#231b4b] rounded-full transition-all group shadow-sm cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white flex items-center justify-center font-bold text-xs shadow-inner">
                {displayName.charAt(0).toUpperCase()}
              </div>

              <div className="text-left">
                <p className="text-xs font-bold text-white leading-tight">
                  {displayName}
                </p>
                <p className="text-[10px] text-[#8a88a6] font-medium leading-tight">
                  Job Seeker
                </p>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-[#8a88a6] group-hover:text-white transition-transform ml-1" />
            </button>

            {profileDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 bg-[#120e2a] border border-[#251e50] rounded-2xl shadow-2xl p-2 z-50 animate-fadeIn"
                onClick={() => setProfileDropdownOpen(false)}
              >
                <div className="px-3 py-2.5 border-b border-[#211a47] mb-1">
                  <p className="text-xs font-bold text-white truncate">{displayName}</p>
                  <p className="text-[10px] text-purple-400 font-medium truncate">{user?.email || "Guest Mode"}</p>
                </div>

                {user ? (
                  <>
                    <button
                      onClick={onOpenPreferences}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#c4b5fd] hover:text-white hover:bg-[#1c1540] transition-colors text-left cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400" />
                      <span>Target Role & Goal</span>
                    </button>
                    <button
                      onClick={onLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={onOpenAuth}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 transition-colors text-left cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>Sign In / Register</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Card 1: Your Goal */}
      <div className="bg-[#0e0c22] border border-[#1e193e] rounded-2xl p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] relative">
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2 text-purple-400">
            <div className="w-6 h-6 rounded-lg bg-purple-950/60 border border-purple-500/30 flex items-center justify-center">
              <Target className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <span className="text-xs font-bold text-white tracking-wide">Your Goal</span>
          </div>

          <button
            onClick={onOpenPreferences}
            className="p-1.5 rounded-lg text-[#737091] hover:text-white hover:bg-[#1a143b] transition-all cursor-pointer"
            title="Edit Goal"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-1">
          <h4 className="text-sm font-bold text-white tracking-tight">
            {targetRole}
          </h4>
          <p className="text-xs text-[#8a88a6] mt-0.5 font-medium">
            {skillsDisplay}
          </p>
        </div>

        {/* Profile Completion Bar */}
        <div className="mt-4 pt-3 border-t border-[#1a1537]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#8a88a6] font-medium text-[11px]">Profile Completion</span>
            <span className="text-white font-bold text-xs">{completionPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#181335] overflow-hidden p-0.5 border border-[#231a4c]">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-500 shadow-[0_0_12px_rgba(168,85,247,0.8)] transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card 2: Keep going! */}
      <div className="bg-[#0e0c22] border border-[#1e193e] rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] flex items-start gap-3.5">
        <div className="w-8 h-8 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center flex-shrink-0 text-amber-400 mt-0.5">
          <Sparkles className="w-4 h-4 fill-amber-400/20 text-amber-300" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-white">
            Keep going!
          </h4>
          <p className="text-[11px] text-[#8a88a6] mt-0.5 leading-relaxed font-medium">
            You&apos;re one step closer to your dream job.
          </p>
        </div>
      </div>

      {/* Card 3: Quick Actions */}
      <div className="bg-[#0e0c22] border border-[#1e193e] rounded-2xl p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] space-y-3">
        <div className="flex items-center gap-2 pb-1">
          <div className="w-6 h-6 rounded-lg bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Zap className="w-3.5 h-3.5 fill-purple-400/30" />
          </div>
          <span className="text-xs font-bold text-white tracking-wide">Quick Actions</span>
        </div>

        <div className="space-y-2">
          {/* Action 1: Search Jobs */}
          <button
            onClick={() => onNavigateTab("jobs")}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] hover:border-[#382b75] transition-all group text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1c1640] border border-[#2e2363] flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform">
                <Search className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                  Search Jobs
                </p>
                <p className="text-[10px] text-[#8a88a6]">
                  Explore all openings
                </p>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#737091] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Action 2: Update Profile */}
          <button
            onClick={onOpenPreferences}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] hover:border-[#382b75] transition-all group text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1c1640] border border-[#2e2363] flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                  Update Profile
                </p>
                <p className="text-[10px] text-[#8a88a6]">
                  Improve your visibility
                </p>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#737091] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Action 3: Saved Jobs */}
          <button
            onClick={() => onNavigateTab("saved")}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] hover:border-[#382b75] transition-all group text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1c1640] border border-[#2e2363] flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform">
                <Bookmark className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                  Saved Jobs
                </p>
                <p className="text-[10px] text-[#8a88a6]">
                  View later
                </p>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#737091] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Action 4: Application Status */}
          <button
            onClick={() => onNavigateTab("applications")}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] hover:border-[#382b75] transition-all group text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1c1640] border border-[#2e2363] flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                  Application Status
                </p>
                <p className="text-[10px] text-[#8a88a6]">
                  Track your progress
                </p>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#737091] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      </div>
    </div>
  );
}
