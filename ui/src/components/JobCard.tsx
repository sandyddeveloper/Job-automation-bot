"use client";

import React, { useState } from "react";
import { 
  Briefcase, 
  MapPin, 
  Bookmark, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  IndianRupee,
  Sparkles
} from "lucide-react";
import { Job, toggleSaveJob, markApplyJob } from "@/lib/api";

interface JobCardProps {
  job: Job;
  onSelectJob: (job: Job) => void;
  onApplySuccess: (jobId: number) => void;
  onSaveToggle: (jobId: number, isSaved: boolean) => void;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  onOpenApplyModal?: (job: Job) => void;
}

export default function JobCard({
  job,
  onSelectJob,
  onApplySuccess,
  onSaveToggle,
  isAuthenticated = false,
  onRequireAuth,
  onOpenApplyModal,
}: JobCardProps) {
  const [isSaved, setIsSaved] = useState(job.is_saved);
  const [isApplied, setIsApplied] = useState(job.applied);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);

  React.useEffect(() => {
    setIsSaved(job.is_saved);
    setIsApplied(job.applied);
  }, [job.is_saved, job.applied]);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    setSaving(true);
    try {
      const res = await toggleSaveJob(job.id);
      setIsSaved(res.is_saved);
      onSaveToggle(job.id, res.is_saved);
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") onRequireAuth?.();
    } finally {
      setSaving(false);
    }
  };

  const handleApplyClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    if (onOpenApplyModal) {
      onOpenApplyModal(job);
      return;
    }
    setApplying(true);
    try {
      await markApplyJob(job.id);
      setIsApplied(true);
      onApplySuccess(job.id);
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") onRequireAuth?.();
    } finally {
      setApplying(false);
    }
    if (job.apply_link) {
      window.open(job.apply_link, "_blank", "noopener,noreferrer");
    }
  };

  // Company avatar abbreviation
  const companyInitials = job.company
    ? job.company
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "TN";

  // Skills parsing
  const skillsList = job.skills
    ? job.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5)
    : ["Java", "SQL", "React"];

  // Formatted salary display
  const displaySalary = job.salary && job.salary !== "Not Disclosed" 
    ? job.salary 
    : "₹ 3.5L – 6L PA";

  const displayExperience = job.experience && job.experience !== "Not specified"
    ? job.experience
    : "0–2 yrs";

  const locationDisplay = job.location || "Chennai (On-site / Hybrid)";

  return (
    <div
      onClick={() => onSelectJob(job)}
      className="bg-[#0e0c22] hover:bg-[#130f2e] border border-[#1e193e] hover:border-[#3e3077] rounded-2xl p-4 sm:p-5 transition-all duration-200 cursor-pointer shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] group relative"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Avatar + Job Info */}
        <div className="flex items-start gap-3.5">
          {/* Company Initial Square Avatar */}
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1d1640] to-[#120d2a] border border-[#2d235e] text-white font-extrabold text-sm flex items-center justify-center flex-shrink-0 shadow-sm group-hover:border-purple-500/40 transition-colors">
            {companyInitials}
          </div>

          <div>
            {/* Company Name */}
            <p className="text-xs text-[#8a88a6] font-medium leading-none">
              {job.company}
            </p>

            {/* Role Title */}
            <h3 className="text-sm sm:text-base font-bold text-white font-['Outfit'] mt-1 group-hover:text-purple-300 transition-colors">
              {job.role}
            </h3>

            {/* Sub-line: Company solutions & Location */}
            <p className="text-xs text-[#737091] mt-0.5">
              {job.company} Solutions • {locationDisplay}
            </p>

            {/* Badges Row: Experience, Salary, Type */}
            <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-[#9593b4]">
              <div className="flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#737091]" />
                <span>{displayExperience}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5 font-semibold text-[#b8b5db]">
                <span>{displaySalary}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#737091]" />
                <span>{job.company_type || "Full-time"}</span>
              </div>
            </div>

            {/* Skills Pills */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {skillsList.map((skill, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-medium bg-[#161233] text-[#a5a3c7] border border-[#261f4c]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Bookmark + Apply Button */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1c173a]">
          {/* Bookmark Button */}
          <button
            onClick={handleToggleSave}
            disabled={saving}
            className={`p-2 rounded-xl transition-all ${
              isSaved
                ? "text-purple-400 bg-purple-950/40 border border-purple-500/40"
                : "text-[#757294] hover:text-white hover:bg-[#1a143b] border border-transparent"
            }`}
            title={isSaved ? "Saved" : "Save Job"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-purple-400 text-purple-400" : ""}`} />
          </button>

          {/* Glowing Purple Apply Now Button */}
          <button
            onClick={handleApplyClick}
            disabled={applying}
            className={`flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
              isApplied
                ? "bg-[#181338] text-purple-300 border border-purple-500/40 cursor-default"
                : "bg-gradient-to-r from-[#5935d6] via-[#6d3ee8] to-[#7c3aed] hover:from-[#663fe6] hover:to-[#8b5cf6] text-white shadow-purple-900/40 hover:shadow-[0_0_20px_rgba(124,58,237,0.5)] hover:-translate-y-0.5"
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-300" />
                <span>Applied</span>
              </>
            ) : (
              <span>Apply Now</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
