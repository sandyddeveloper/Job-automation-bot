"use client";

import React from "react";
import { Briefcase, Zap, Star, BookmarkCheck, ArrowUpRight, TrendingUp } from "lucide-react";
import { JobStats } from "@/lib/api";

interface StatsCardsProps {
  stats: JobStats;
  onFilterHighMatch?: () => void;
  onFilterSaved?: () => void;
  onFilterToday?: () => void;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. Total Scraped Opportunities */}
      <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-[0_2px_12px_-4px_rgba(124,58,237,0.06)] hover:shadow-[0_8px_24px_-4px_rgba(124,58,237,0.12)] hover:border-purple-200 transition-all duration-200 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Total Scraped
          </span>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
            <Briefcase className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit']">
            {stats.total_jobs}
          </span>
          <span className="text-xs font-semibold text-purple-600">vacancies</span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-purple-50 text-[11px] text-slate-500">
          <span>LinkedIn, Indeed, ATS</span>
          <span className="text-emerald-600 font-bold flex items-center">
            <ArrowUpRight className="w-3 h-3" /> 100% Live
          </span>
        </div>
      </div>

      {/* 2. Today's Fresh Jobs */}
      <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-[0_2px_12px_-4px_rgba(124,58,237,0.06)] hover:shadow-[0_8px_24px_-4px_rgba(124,58,237,0.12)] hover:border-purple-200 transition-all duration-200 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Posted Today
          </span>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
            <Zap className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit']">
            {stats.fresh_today}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold text-purple-700 bg-purple-50 rounded-full border border-purple-200">
            Fresh 24h
          </span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-purple-50 text-[11px] text-slate-500">
          <span>Indexed within 24h</span>
          <span className="text-purple-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> New
          </span>
        </div>
      </div>

      {/* 3. High Match Score (>=85%) */}
      <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-[0_2px_12px_-4px_rgba(124,58,237,0.06)] hover:shadow-[0_8px_24px_-4px_rgba(124,58,237,0.12)] hover:border-purple-200 transition-all duration-200 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            High Match (85%+)
          </span>
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Star className="w-4 h-4 fill-emerald-500/20" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit']">
            {stats.high_match_jobs}
          </span>
          <span className="text-xs font-bold text-emerald-600">Top Priority</span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-purple-50 text-[11px] text-slate-500">
          <span>Role & skill alignment</span>
          <span className="text-purple-600 font-bold font-mono">Top 23%</span>
        </div>
      </div>

      {/* 4. Applied & Bookmarked */}
      <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-[0_2px_12px_-4px_rgba(124,58,237,0.06)] hover:shadow-[0_8px_24px_-4px_rgba(124,58,237,0.12)] hover:border-purple-200 transition-all duration-200 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Pipeline Activity
          </span>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
            <BookmarkCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit']">
            {stats.applied_jobs}
          </span>
          <span className="text-xs font-semibold text-slate-500">
            applied ({stats.saved_jobs} saved)
          </span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-purple-50 text-[11px] text-slate-500">
          <span>Application Tracker</span>
          <span className="text-purple-700 font-bold">Active</span>
        </div>
      </div>
    </div>
  );
}
