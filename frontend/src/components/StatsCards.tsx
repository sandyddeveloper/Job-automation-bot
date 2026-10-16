"use client";

import React from "react";
import { Briefcase, Zap, Star, BookmarkCheck } from "lucide-react";
import { JobStats } from "@/lib/api";

interface StatsCardsProps {
  stats: JobStats;
  onFilterHighMatch?: () => void;
  onFilterSaved?: () => void;
  onFilterToday?: () => void;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* 1. Total Scraped Opportunities */}
      <div className="glass-panel p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl group-hover:bg-indigo-500/20 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Total Scraped</span>
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Briefcase className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white tracking-tight font-['Outfit']">{stats.total_jobs}</span>
          <span className="text-xs text-[var(--text-dim)]">vacancies</span>
        </div>
        <p className="text-[11px] text-[var(--text-dim)] mt-2">Across LinkedIn, Indeed, ATS & Foundit</p>
      </div>

      {/* 2. Today's Fresh Jobs */}
      <div className="glass-panel p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Posted Today</span>
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Zap className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white tracking-tight font-['Outfit']">{stats.fresh_today}</span>
          <span className="px-2 py-0.5 text-[10px] font-semibold text-cyan-400 bg-cyan-500/10 rounded-full border border-cyan-500/20">
            Live Fresh
          </span>
        </div>
        <p className="text-[11px] text-[var(--text-dim)] mt-2">Newest openings indexed within 24h</p>
      </div>

      {/* 3. High Match Score (>=85%) */}
      <div className="glass-panel p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">High Match (85%+)</span>
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Star className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white tracking-tight font-['Outfit']">{stats.high_match_jobs}</span>
          <span className="text-xs text-emerald-400 font-medium">Top Priority</span>
        </div>
        <p className="text-[11px] text-[var(--text-dim)] mt-2">Strong role, tech stack & experience alignment</p>
      </div>

      {/* 4. Applied & Bookmarked */}
      <div className="glass-panel p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl group-hover:bg-amber-500/20 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Applied / Saved</span>
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <BookmarkCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white tracking-tight font-['Outfit']">{stats.applied_jobs}</span>
          <span className="text-xs text-[var(--text-dim)]">applied ({stats.saved_jobs} saved)</span>
        </div>
        <p className="text-[11px] text-[var(--text-dim)] mt-2">Tracked in your active pipeline</p>
      </div>
    </div>
  );
}
