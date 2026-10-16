"use client";

import React, { useState } from "react";
import { 
  X, 
  Building, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Mail, 
  ExternalLink, 
  Sparkles, 
  SendHorizontal, 
  Check, 
  Copy, 
  FileText,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { Job, markApplyJob } from "@/lib/api";

interface JobDetailModalProps {
  job: Job | null;
  onClose: () => void;
  onApplySuccess: (jobId: number) => void;
  candidateName?: string;
}

export default function JobDetailModal({
  job,
  onClose,
  onApplySuccess,
  candidateName = "Indhu S",
}: JobDetailModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [isApplied, setIsApplied] = useState(job?.applied || false);
  const [activeTab, setActiveTab] = useState<"overview" | "cover_letter">("overview");

  if (!job) return null;

  const score = job.match_score || 75;
  const skillsList = job.skills
    ? job.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const handleApply = async () => {
    await markApplyJob(job.id);
    setIsApplied(true);
    onApplySuccess(job.id);
    if (job.apply_link) {
      window.open(job.apply_link, "_blank", "noopener,noreferrer");
    }
  };

  const copyEmail = () => {
    if (job.hr_email) {
      navigator.clipboard.writeText(job.hr_email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  // Generate dynamic cover letter preview
  const coverLetterText = `Dear Hiring Team,
I hope you are doing well.

My name is ${candidateName}, and I am writing to express my strong interest in the ${job.role} position at ${job.company}.

With hands-on professional experience specializing in modern software development, high-performance APIs, and clean scalable architecture, I am confident in my ability to immediately make a positive impact on your engineering initiatives at ${job.company}.

Key highlights of my background:
- Technical Alignment: Hands-on experience with ${job.skills || "modern tech stack and design patterns"}.
- Production Architecture: Designing type-safe schemas, microservices, robust error handling, and RESTful APIs.
- Collaborative Engineering: Continuous integration (CI/CD), Git workflows, and unit testing.

Please find my resume attached for your consideration. I look forward to hearing from you.

Warm regards,
${candidateName}`;

  const copyCoverLetter = () => {
    navigator.clipboard.writeText(coverLetterText);
    setCopiedLetter(true);
    setTimeout(() => setCopiedLetter(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="w-full max-w-2xl max-h-[90vh] glass-panel p-6 sm:p-8 overflow-y-auto relative border-indigo-500/20 shadow-2xl shadow-indigo-500/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[var(--text-muted)] hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header: Company + Role */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-400 p-[1px] shrink-0">
            <div className="w-full h-full bg-[#0d121f] rounded-[15px] flex items-center justify-center font-bold text-white text-xl">
              {job.company.charAt(0)}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-[var(--text-muted)]">{job.company}</span>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                {job.company_type || "Startup"}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
              {job.role}
            </h2>
          </div>
        </div>

        {/* Tab Switcher: Overview vs Cover Letter */}
        <div className="flex items-center gap-2 p-1 bg-white/[0.03] rounded-xl border border-[var(--border-subtle)] mb-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "overview"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-[var(--text-muted)] hover:text-white"
            }`}
          >
            Overview & Requirements
          </button>
          <button
            onClick={() => setActiveTab("cover_letter")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "cover_letter"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-[var(--text-muted)] hover:text-white"
            }`}
          >
            Tailored Cover Letter
          </button>
        </div>

        {activeTab === "overview" ? (
          <div className="space-y-6">
            {/* Match Score Card */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent border border-indigo-500/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-lg font-['Outfit']">
                  {score}%
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    AI Match Evaluation
                  </h4>
                  <p className="text-xs text-[var(--text-dim)]">Role match: 40/40 • Location: 20/20 • Stack: High</p>
                </div>
              </div>
              <span className="px-3 py-1 text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full">
                High Compatibility
              </span>
            </div>

            {/* Metrics Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)]">
                <span className="text-[var(--text-dim)] block mb-1">Location</span>
                <span className="font-semibold text-white flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  {job.location || "Chennai"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)]">
                <span className="text-[var(--text-dim)] block mb-1">Experience</span>
                <span className="font-semibold text-white flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                  {job.experience || "2 Years"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)]">
                <span className="text-[var(--text-dim)] block mb-1">Compensation</span>
                <span className="font-semibold text-white flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  {job.salary || "Not Disclosed"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)]">
                <span className="text-[var(--text-dim)] block mb-1">Source</span>
                <span className="font-semibold text-white truncate block">
                  {job.source || "Platform"}
                </span>
              </div>
            </div>

            {/* Extracted Skills */}
            {skillsList.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  Detected Technical Stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {skillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* HR Contact Box */}
            {job.hr_email && (
              <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] flex items-center justify-between">
                <div>
                  <span className="text-xs text-[var(--text-dim)] block mb-0.5">Recruiter / Careers Email</span>
                  <span className="text-sm font-mono text-emerald-400 font-semibold">{job.hr_email}</span>
                </div>
                <button
                  onClick={copyEmail}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-colors"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? "Copied" : "Copy Email"}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Cover Letter Tab */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">Auto-generated for {job.company}</span>
              <button
                onClick={copyCoverLetter}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition-colors"
              >
                {copiedLetter ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLetter ? "Copied" : "Copy Letter"}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-black/40 border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] whitespace-pre-wrap font-mono leading-relaxed max-h-[320px] overflow-y-auto">
              {coverLetterText}
            </pre>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t border-white/[0.05]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-xl text-[var(--text-muted)] hover:text-white transition-colors"
          >
            Close
          </button>

          {isApplied ? (
            <span className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4" />
              <span>Applied to {job.company}</span>
            </span>
          ) : (
            <button
              onClick={handleApply}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500/40 shadow-lg shadow-indigo-600/30 transition-all"
            >
              <SendHorizontal className="w-4 h-4" />
              <span>Apply & Mark Tracked</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
