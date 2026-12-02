"use client";

import React, { useState } from "react";
import { 
  Search, 
  Bookmark, 
  CheckCircle2, 
  RotateCcw, 
  ChevronDown, 
  SlidersHorizontal,
  Mail,
  Download,
  X
} from "lucide-react";

export type LayoutMode = "grid" | "table" | "split";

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
  emailOnly: boolean;
  onToggleEmailOnly: () => void;
  onResetFilters: () => void;
  totalFilteredCount: number;
  layoutMode: LayoutMode;
  onLayoutChange: (mode: LayoutMode) => void;
  onExportData: () => void;
  activeRole?: string;
  userOnly?: boolean;
  onToggleUserOnly?: () => void;
  isAuthenticated?: boolean;
  onOpenAuth?: () => void;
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
  emailOnly,
  onToggleEmailOnly,
  onResetFilters,
  totalFilteredCount,
  layoutMode,
  onLayoutChange,
  onExportData,
  activeRole = "",
  userOnly = true,
  onToggleUserOnly,
  isAuthenticated = false,
  onOpenAuth,
}: FilterBarProps) {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const hasActiveFilters = Boolean(
    searchQuery || selectedTier || minScore > 0 || savedOnly || appliedOnly || emailOnly
  );

  return (
    <div className="bg-[#0e0c22] rounded-2xl border border-[#1e193e] p-4 sm:p-5 space-y-4 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)]">
      {/* Top Search Bar (Matching Screen 4) */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#737091]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search jobs, skills, or companies..."
          className="w-full pl-11 pr-10 py-3 bg-[#14102e] border border-[#231a4c] focus:border-purple-500 rounded-xl text-xs sm:text-sm text-white placeholder-[#737091] outline-none transition-all shadow-inner"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#737091] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Pills Row (Matching Screen 4: All Filters, Experience, Location, Salary, Type) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {/* All Filters / Reset */}
          <button
            onClick={hasActiveFilters ? onResetFilters : undefined}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              hasActiveFilters
                ? "bg-purple-950/60 border border-purple-500/40 text-purple-300 hover:text-white"
                : "bg-[#14102e] border border-[#231a4c] text-[#8a88a6] hover:text-white"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400" />
            <span>{hasActiveFilters ? "Clear Filters" : "All Filters"}</span>
          </button>

          {/* Company Type Pill */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown("type")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                selectedTier
                  ? "bg-[#1a143b] text-purple-300 border-purple-500/40"
                  : "bg-[#14102e] text-[#8a88a6] border-[#231a4c] hover:text-white"
              }`}
            >
              <span>{selectedTier || "Type"}</span>
              <ChevronDown className="w-3 h-3 text-[#737091]" />
            </button>

            {activeDropdown === "type" && (
              <div 
                className="absolute top-full left-0 mt-1.5 w-44 bg-[#120e2a] border border-[#251e50] rounded-xl shadow-2xl p-1.5 z-40"
                onClick={() => setActiveDropdown(null)}
              >
                {["", "Product", "MNC", "Startup"].map((t) => (
                  <button
                    key={t}
                    onClick={() => onTierChange(t)}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-[#c4b5fd] hover:text-white hover:bg-[#1c1540] transition-colors"
                  >
                    {t || "All Types"}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Match Score Filter */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown("score")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                minScore > 0
                  ? "bg-[#1a143b] text-purple-300 border-purple-500/40"
                  : "bg-[#14102e] text-[#8a88a6] border-[#231a4c] hover:text-white"
              }`}
            >
              <span>{minScore > 0 ? `${minScore}%+ Match` : "Experience / Match"}</span>
              <ChevronDown className="w-3 h-3 text-[#737091]" />
            </button>

            {activeDropdown === "score" && (
              <div 
                className="absolute top-full left-0 mt-1.5 w-48 bg-[#120e2a] border border-[#251e50] rounded-xl shadow-2xl p-2.5 z-40"
                onClick={() => setActiveDropdown(null)}
              >
                {[0, 80, 85, 90].map((s) => (
                  <button
                    key={s}
                    onClick={() => onMinScoreChange(s)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#c4b5fd] hover:text-white hover:bg-[#1c1540] transition-colors"
                  >
                    {s === 0 ? "Any Match Score" : `${s}%+ Match Score`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Email HR Filter */}
          <button
            onClick={onToggleEmailOnly}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              emailOnly
                ? "bg-[#1a143b] text-purple-300 border-purple-500/40"
                : "bg-[#14102e] text-[#8a88a6] border-[#231a4c] hover:text-white"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Recruiter Email</span>
          </button>
        </div>

        {/* Showing Count (Matching Screen 4: Showing 48 jobs) */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#8a88a6] font-medium">
            Showing <strong className="text-white font-bold">{totalFilteredCount}</strong> jobs
          </span>

          <button
            onClick={onExportData}
            className="p-1.5 rounded-lg bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] text-[#8a88a6] hover:text-white transition-all cursor-pointer"
            title="Export Jobs JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
