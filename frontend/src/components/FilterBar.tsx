"use client";

import React from "react";
import { Search, Bookmark, CheckCircle2, RotateCcw, Building2, MapPin } from "lucide-react";

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedTier: string;
  onTierChange: (tier: string) => void;
  minScore: number;
  onMinScoreChange: (score: number) => void;
  savedOnly: boolean;
  onToggleSavedOnly: () => void;
  appliedOnly: boolean;
  onToggleAppliedOnly: () => void;
  onResetFilters: () => void;
  totalFilteredCount: number;
}

export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedTier,
  onTierChange,
  minScore,
  onMinScoreChange,
  savedOnly,
  onToggleSavedOnly,
  appliedOnly,
  onToggleAppliedOnly,
  onResetFilters,
  totalFilteredCount,
}: FilterBarProps) {
  const tiers = [
    { label: "All Tiers", value: "" },
    { label: "Product Giants", value: "Product" },
    { label: "Tier-1 MNCs", value: "MNC" },
    { label: "High-Growth Startups", value: "Startup" },
  ];

  return (
    <div className="glass-panel-static p-4 sm:p-5 mb-6 space-y-4">
      {/* Top Search & Actions Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-dim)]" />
          <input
            type="text"
            placeholder="Search by role title, company name, or technology..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.06] border border-[var(--border-subtle)] focus:border-indigo-500 rounded-xl text-sm text-white placeholder-[var(--text-dim)] transition-all outline-none"
          />
        </div>

        {/* Min Score Dropdown */}
        <div className="flex items-center gap-2">
          <select
            value={minScore}
            onChange={(e) => onMinScoreChange(Number(e.target.value))}
            className="px-3 py-2.5 bg-white/[0.03] hover:bg-white/[0.05] border border-[var(--border-subtle)] focus:border-indigo-500 rounded-xl text-xs font-semibold text-white outline-none cursor-pointer"
          >
            <option value={0} className="bg-[#0d121f]">All Match Scores</option>
            <option value={80} className="bg-[#0d121f]">Score ≥ 80%</option>
            <option value={85} className="bg-[#0d121f]">Score ≥ 85% (High Match)</option>
            <option value={90} className="bg-[#0d121f]">Score ≥ 90% (Top Tier)</option>
          </select>

          {/* Reset Filters */}
          <button
            onClick={onResetFilters}
            className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[var(--text-muted)] hover:text-white border border-[var(--border-subtle)] transition-colors"
            title="Reset Filters"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Pills Row: Tiers & Quick Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.05]">
        {/* Company Tier Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {tiers.map((t) => {
            const active = selectedTier === t.value;
            return (
              <button
                key={t.label}
                onClick={() => onTierChange(t.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "bg-white/[0.03] hover:bg-white/[0.07] text-[var(--text-muted)] hover:text-white border border-[var(--border-subtle)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Saved & Applied Toggle Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSavedOnly}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
              savedOnly
                ? "bg-amber-500/10 text-amber-400 border-amber-500/40"
                : "bg-white/[0.03] text-[var(--text-muted)] hover:text-white border-[var(--border-subtle)]"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Only</span>
          </button>

          <button
            onClick={onToggleAppliedOnly}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
              appliedOnly
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/40"
                : "bg-white/[0.03] text-[var(--text-muted)] hover:text-white border-[var(--border-subtle)]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Applied Only</span>
          </button>

          <span className="text-xs text-[var(--text-dim)] pl-2">
            Showing <strong className="text-white font-semibold">{totalFilteredCount}</strong> jobs
          </span>
        </div>
      </div>
    </div>
  );
}
