"use client";

import React from "react";
import { Bookmark, FileText, ArrowRight, Search } from "lucide-react";

interface EmptyStateProps {
  type: "saved" | "applications" | "search";
  onAction?: () => void;
  actionText?: string;
}

export default function EmptyState({
  type,
  onAction,
  actionText,
}: EmptyStateProps) {
  if (type === "saved") {
    return (
      <div className="w-full max-w-md mx-auto my-12 p-8 rounded-2xl bg-[#0e0c22] border border-[#1e193e] text-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)]">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#19123b] border border-[#2b1f5e] flex items-center justify-center text-purple-400 mb-4 shadow-sm">
          <Bookmark className="w-6 h-6 fill-purple-400/20 text-purple-400" />
        </div>
        <h3 className="text-base font-bold text-white tracking-tight font-['Outfit']">
          No Saved Jobs Yet
        </h3>
        <p className="text-xs text-[#8a88a6] mt-1.5 leading-relaxed">
          Save your favorite jobs and come back later.
        </p>
        <button
          onClick={onAction}
          className="mt-5 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/40 transition-all cursor-pointer"
        >
          {actionText || "Browse Jobs"}
        </button>
      </div>
    );
  }

  if (type === "applications") {
    return (
      <div className="w-full max-w-md mx-auto my-12 p-8 rounded-2xl bg-[#0e0c22] border border-[#1e193e] text-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)]">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#19123b] border border-[#2b1f5e] flex items-center justify-center text-purple-400 mb-4 shadow-sm">
          <FileText className="w-6 h-6 text-purple-400" />
        </div>
        <h3 className="text-base font-bold text-white tracking-tight font-['Outfit']">
          No Applications Yet
        </h3>
        <p className="text-xs text-[#8a88a6] mt-1.5 leading-relaxed">
          Start applying to jobs and track your progress here.
        </p>
        <button
          onClick={onAction}
          className="mt-5 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/40 transition-all cursor-pointer"
        >
          {actionText || "Explore Jobs"}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto my-12 p-8 rounded-2xl bg-[#0e0c22] border border-[#1e193e] text-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)]">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-[#19123b] border border-[#2b1f5e] flex items-center justify-center text-purple-400 mb-4 shadow-sm">
        <Search className="w-6 h-6 text-purple-400" />
      </div>
      <h3 className="text-base font-bold text-white tracking-tight font-['Outfit']">
        No Matching Jobs Found
      </h3>
      <p className="text-xs text-[#8a88a6] mt-1.5 leading-relaxed">
        Try adjusting your search criteria or clear your active filters.
      </p>
      <button
        onClick={onAction}
        className="mt-5 px-5 py-2.5 rounded-full bg-[#1c1540] hover:bg-[#251d54] text-purple-300 border border-purple-500/30 text-xs font-bold transition-all cursor-pointer"
      >
        {actionText || "Reset Filters"}
      </button>
    </div>
  );
}
