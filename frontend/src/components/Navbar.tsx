"use client";

import React, { useState } from "react";
import { Sparkles, Bot, RefreshCw, User as UserIcon, SlidersHorizontal, LogOut, CheckCircle2 } from "lucide-react";
import { triggerScraper, User } from "@/lib/api";

interface NavbarProps {
  user: User | null;
  activeRole: string;
  onOpenPreferences: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onRefreshJobs: () => void;
}

export default function Navbar({
  user,
  activeRole,
  onOpenPreferences,
  onOpenAuth,
  onLogout,
  onRefreshJobs,
}: NavbarProps) {
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeSuccess, setScrapeSuccess] = useState(false);

  const handleTriggerScraper = async () => {
    setIsScraping(true);
    setScrapeSuccess(false);
    try {
      await triggerScraper();
      setScrapeSuccess(true);
      setTimeout(() => {
        setScrapeSuccess(false);
        setIsScraping(false);
        onRefreshJobs();
      }, 3000);
    } catch {
      setIsScraping(false);
      onRefreshJobs();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[#07090e]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-[#0d121f] rounded-[11px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-white font-['Outfit']">
                Job<span className="gradient-text-accent">Auto</span>
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                SaaS v2.0
              </span>
            </div>
            <p className="text-xs text-[var(--text-dim)] hidden sm:block">Automated Multi-Platform Job Intelligence</p>
          </div>
        </div>

        {/* Center Target Role Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08]">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-[var(--text-dim)]">Target:</span>
          <span className="text-xs font-semibold text-white">{activeRole}</span>
          <button
            onClick={onOpenPreferences}
            className="ml-1 text-[var(--text-muted)] hover:text-white transition-colors"
            title="Edit Role & Filters"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Trigger 5-Worker Scraper Button */}
          <button
            onClick={handleTriggerScraper}
            disabled={isScraping}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-200 border ${
              scrapeSuccess
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : "bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500/40 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30"
            }`}
          >
            {scrapeSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>5 Workers Active</span>
              </>
            ) : (
              <>
                <RefreshCw className={`w-3.5 h-3.5 ${isScraping ? "animate-spin text-white" : ""}`} />
                <span className="hidden sm:inline">Scrape Jobs</span>
              </>
            )}
          </button>

          {/* Preferences Button */}
          <button
            onClick={onOpenPreferences}
            className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[var(--text-muted)] hover:text-white border border-[var(--border-subtle)] transition-colors"
            title="Search Preferences"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {/* User Auth Section */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[var(--border-subtle)]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-md">
                {user.email.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={onLogout}
                className="p-2 rounded-xl hover:bg-rose-500/10 text-[var(--text-dim)] hover:text-rose-400 transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/[0.1] transition-all"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
