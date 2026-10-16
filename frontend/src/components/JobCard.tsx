"use client";

import React, { useState } from "react";
import { 
  Building, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Mail, 
  ExternalLink, 
  Bookmark, 
  Check, 
  Copy, 
  SendHorizontal, 
  Sparkles,
  CheckCircle2
} from "lucide-react";
import { Job, toggleSaveJob, markApplyJob } from "@/lib/api";

interface JobCardProps {
  job: Job;
  onSelectJob: (job: Job) => void;
  onApplySuccess: (jobId: number) => void;
  onSaveToggle: (jobId: number, isSaved: boolean) => void;
}

export default function JobCard({
  job,
  onSelectJob,
  onApplySuccess,
  onSaveToggle,
}: JobCardProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isSaved, setIsSaved] = useState(job.is_saved);
  const [isApplied, setIsApplied] = useState(job.applied);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);

  const copyEmail = (e: React.MouseEvent, email: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setSaving(true);
    try {
      const res = await toggleSaveJob(job.id);
      setIsSaved(res.is_saved);
      onSaveToggle(job.id, res.is_saved);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickApply = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setApplying(true);
    try {
      await markApplyJob(job.id);
      setIsApplied(true);
      onApplySuccess(job.id);
      if (job.apply_link) {
        window.open(job.apply_link, "_blank", "noopener,noreferrer");
      }
    } finally {
      setApplying(false);
    }
  };

  // Dynamic Match Score Theme
  const score = job.match_score || 75;
  const scoreTheme =
    score >= 90
      ? { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30", glow: "shadow-emerald-500/10" }
      : score >= 80
      ? { text: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/30", glow: "shadow-indigo-500/10" }
      : { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30", glow: "shadow-amber-500/10" };

  // Company Tier Theme
  const tier = job.company_type || "Startup";
  const tierColor =
    tier === "Product"
      ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
      : tier === "MNC"
      ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
      : "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";

  const skillsList = job.skills
    ? job.skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 5)
    : [];

  return (
    <div
      onClick={() => onSelectJob(job)}
      className="glass-panel p-5 cursor-pointer relative transition-all duration-300 hover:-translate-y-1 group"
    >
      {/* Top Header: Company + Tiers + Match Badge */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] flex items-center justify-center font-bold text-white text-sm group-hover:border-indigo-500/40 transition-colors">
            {job.company.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                {job.company}
              </h3>
              <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${tierColor}`}>
                {tier}
              </span>
            </div>
            <span className="text-[11px] text-[var(--text-dim)]">Source: {job.source || "Platform"}</span>
          </div>
        </div>

        {/* Match Score Badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${scoreTheme.bg} ${scoreTheme.text} ${scoreTheme.border} ${scoreTheme.glow} shadow-lg`}>
          <Sparkles className="w-3.5 h-3.5" />
          <span>{score}% Match</span>
        </div>
      </div>

      {/* Role Title */}
      <h2 className="text-base font-bold text-white mb-3 line-clamp-1 group-hover:gradient-text-accent transition-all font-['Outfit']">
        {job.role}
      </h2>

      {/* Key Metrics Grid: Location, Exp, Salary */}
      <div className="grid grid-cols-3 gap-2 mb-4 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">{job.location || "Chennai"}</span>
        </div>
        <div className="flex items-center gap-1.5 truncate">
          <Briefcase className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className="truncate">{job.experience || "2 Years"}</span>
        </div>
        <div className="flex items-center gap-1.5 truncate">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">{job.salary || "Not Disclosed"}</span>
        </div>
      </div>

      {/* Tech Skills Pills */}
      {skillsList.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {skillsList.map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 text-[10px] font-medium bg-white/[0.03] text-[var(--text-muted)] border border-white/[0.06] rounded-md"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Footer Actions: Recruiter Email + Apply + Bookmark */}
      <div className="flex items-center justify-between pt-3 border-t border-white/[0.05] text-xs">
        {/* Recruiter Email with Copy */}
        {job.hr_email ? (
          <button
            onClick={(e) => copyEmail(e, job.hr_email!)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-colors"
            title="Click to copy recruiter email"
          >
            {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
            <span className="font-mono text-[11px] truncate max-w-[130px]">{job.hr_email}</span>
          </button>
        ) : (
          <span className="text-[11px] text-[var(--text-dim)]">Direct Portal Apply</span>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Bookmark Toggle */}
          <button
            onClick={handleToggleSave}
            disabled={saving}
            className={`p-1.5 rounded-lg border transition-all ${
              isSaved
                ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                : "bg-white/[0.03] text-[var(--text-dim)] hover:text-white border-white/[0.08]"
            }`}
            title={isSaved ? "Saved" : "Save opportunity"}
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>

          {/* Quick Apply Button */}
          {isApplied ? (
            <span className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Applied</span>
            </span>
          ) : (
            <button
              onClick={handleQuickApply}
              disabled={applying}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500/40 shadow-md shadow-indigo-600/20 transition-all"
            >
              <SendHorizontal className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
