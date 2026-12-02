"use client";

import React, { useState } from "react";
import { 
  X, 
  ArrowLeft, 
  Briefcase, 
  MapPin, 
  Clock, 
  Coins, 
  Bookmark, 
  Mail, 
  Send, 
  CheckCircle2, 
  Building2, 
  ExternalLink,
  Sparkles,
  Share2
} from "lucide-react";
import { Job, markApplyJob, toggleSaveJob, sendJobEmailApplication } from "@/lib/api";

interface JobDetailModalProps {
  job: Job | null;
  onClose: () => void;
  onApplySuccess: (jobId: number) => void;
  candidateName?: string;
  candidateEmail?: string;
  onSaveToggle?: (jobId: number, isSaved: boolean) => void;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  onOpenApplyModal?: (job: Job) => void;
}

export default function JobDetailModal({
  job,
  onClose,
  onApplySuccess,
  candidateName = "Santhosh Raj",
  candidateEmail = "",
  onSaveToggle,
  isAuthenticated = false,
  onRequireAuth,
  onOpenApplyModal,
}: JobDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "skills" | "company" | "similar">("overview");
  const [isSaved, setIsSaved] = useState(job?.is_saved || false);
  const [isApplied, setIsApplied] = useState(job?.applied || false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  React.useEffect(() => {
    if (job) {
      setIsSaved(job.is_saved);
      setIsApplied(job.applied);
      setEmailStatus(null);
    }
  }, [job]);

  if (!job) return null;

  const companyInitials = job.company
    ? job.company.slice(0, 2).toUpperCase()
    : "TN";

  const skillsList = job.skills
    ? job.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : ["Java", "SQL", "Spring Boot", "React", "Git"];

  const handleSave = async () => {
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    try {
      const res = await toggleSaveJob(job.id);
      setIsSaved(res.is_saved);
      onSaveToggle?.(job.id, res.is_saved);
    } catch {}
  };

  const handleApplyClick = () => {
    if (onOpenApplyModal) {
      onOpenApplyModal(job);
    } else {
      handleDirectApply();
    }
  };

  const handleDirectApply = async () => {
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    try {
      await markApplyJob(job.id);
      setIsApplied(true);
      onApplySuccess(job.id);
    } catch {}
    if (job.apply_link) {
      window.open(job.apply_link, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-4xl bg-[#090717] border border-[#231a4c] rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Back & Close Bar */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-[#1b143a] bg-[#0c0920]">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-xs font-semibold text-[#8a88a6] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Jobs</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#757294] hover:text-white hover:bg-[#1a143b] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header Card (Matching Screen 5) */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0c22] border border-[#1e193e] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              {/* Company Initial Square */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1f1647] to-[#120d2a] border border-[#34276d] text-white font-extrabold text-lg flex items-center justify-center flex-shrink-0 shadow-md">
                {companyInitials}
              </div>

              <div>
                <p className="text-xs text-[#8a88a6] font-medium leading-none">
                  {job.company}
                </p>
                <h1 className="text-lg sm:text-xl font-bold text-white font-['Outfit'] mt-1">
                  {job.role}
                </h1>
                <p className="text-xs text-[#737091] mt-1">
                  {job.company} Solutions • {job.location} • {job.experience || "0-2 yrs"} • {job.salary || "₹3.5L - 6L PA"} • {job.company_type || "Full-time"}
                </p>
              </div>
            </div>

            {/* Right: Apply Now & Bookmark */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <button
                onClick={handleSave}
                className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                  isSaved
                    ? "text-purple-400 bg-purple-950/40 border border-purple-500/40"
                    : "text-[#757294] hover:text-white hover:bg-[#1a143b] border border-[#231a4c]"
                }`}
                title={isSaved ? "Saved" : "Save Job"}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? "fill-purple-400 text-purple-400" : ""}`} />
              </button>

              <button
                onClick={handleApplyClick}
                className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${
                  isApplied
                    ? "bg-[#181338] text-purple-300 border border-purple-500/40"
                    : "bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-900/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.7)]"
                }`}
              >
                {isApplied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-purple-300" />
                    <span>Applied</span>
                  </>
                ) : (
                  <span>Apply Now</span>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Tabs (Overview, Skills, Company, Similar Jobs) */}
          <div className="flex items-center gap-2 border-b border-[#1c173a] pb-1">
            {[
              { id: "overview" as const, label: "Overview" },
              { id: "skills" as const, label: "Skills" },
              { id: "company" as const, label: "Company" },
              { id: "similar" as const, label: "Similar Jobs" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-2 px-3 text-xs font-bold transition-all relative cursor-pointer ${
                    isActive ? "text-white" : "text-[#8a88a6] hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* 2-Column Content (Matching Screen 5) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (8 Cols): About, Requirements, Required Skills */}
            <div className="lg:col-span-8 space-y-6">
              {/* About the Role */}
              <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 space-y-3">
                <h3 className="text-sm font-bold text-white font-['Outfit']">
                  About the Role
                </h3>
                <p className="text-xs text-[#9d9abf] leading-relaxed">
                  We are looking for a motivated {job.role} to join our growing team. You will work on real-world projects and gain hands-on experience in building scalable web applications.
                </p>
              </div>

              {/* Requirements */}
              <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 space-y-3">
                <h3 className="text-sm font-bold text-white font-['Outfit']">
                  Requirements
                </h3>
                <ul className="space-y-2 text-xs text-[#9d9abf]">
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                    <span>0–2 years of hands-on software development experience</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                    <span>Good knowledge of {skillsList.slice(0, 2).join(" / ") || "Java / SQL"}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                    <span>Understanding of web development architectures and RESTful APIs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                    <span>Willingness to learn and grow in a fast-paced environment</span>
                  </li>
                </ul>
              </div>

              {/* Required Skills */}
              <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 space-y-3">
                <h3 className="text-sm font-bold text-white font-['Outfit']">
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skillsList.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#161233] text-[#c4b5fd] border border-[#281f54]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column (4 Cols): Key Details Card & HR Email */}
            <div className="lg:col-span-4 space-y-6">
              {/* Key Details Card */}
              <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 space-y-4">
                <h3 className="text-sm font-bold text-white pb-2 border-b border-[#1c173a]">
                  Key Details
                </h3>

                <div className="space-y-3 text-xs">
                  {/* Experience */}
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#181235] border border-[#291e54] flex items-center justify-center text-purple-400 flex-shrink-0">
                      <Briefcase className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#737091] font-medium">Experience</p>
                      <p className="text-white font-bold">{job.experience || "0–2 years"}</p>
                    </div>
                  </div>

                  {/* Salary */}
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#181235] border border-[#291e54] flex items-center justify-center text-purple-400 flex-shrink-0">
                      <Coins className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#737091] font-medium">Salary</p>
                      <p className="text-white font-bold">{job.salary || "₹3.5L - 6L PA"}</p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#181235] border border-[#291e54] flex items-center justify-center text-purple-400 flex-shrink-0">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#737091] font-medium">Location</p>
                      <p className="text-white font-bold">{job.location || "Chennai (On-site / Hybrid)"}</p>
                    </div>
                  </div>

                  {/* Job Type */}
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#181235] border border-[#291e54] flex items-center justify-center text-purple-400 flex-shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#737091] font-medium">Job Type</p>
                      <p className="text-white font-bold">{job.company_type || "Full-time"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Recruiter Contact Card */}
              {job.hr_email && (
                <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-bold text-white">HR Contact</span>
                  </div>
                  <p className="text-xs font-mono text-purple-300 break-all">
                    {job.hr_email}
                  </p>
                  <button
                    onClick={handleApplyClick}
                    className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    Direct Email Apply
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
