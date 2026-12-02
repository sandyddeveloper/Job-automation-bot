"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Building, 
  MapPin, 
  ExternalLink, 
  Sparkles, 
  CheckCircle2, 
  Bookmark, 
  ArrowRight,
  Clock,
  Award,
  ChevronRight,
  Mail,
  RefreshCw,
  RotateCcw,
  Plus
} from "lucide-react";
import { Job, toggleSaveJob, markApplyJob, fetchUserPipelineJobs } from "@/lib/api";

interface PipelineBoardProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onApplySuccess: (jobId: number) => void;
  onSaveToggle: (jobId: number, isSaved: boolean) => void;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
}

export default function PipelineBoard({
  jobs,
  onSelectJob,
  onApplySuccess,
  onSaveToggle,
  isAuthenticated = false,
  onRequireAuth,
}: PipelineBoardProps) {
  const [pipelineData, setPipelineData] = useState<{
    savedJobs: Job[];
    appliedJobs: Job[];
    eliteMatches: Job[];
    strongMatches: Job[];
  }>({
    savedJobs: [],
    appliedJobs: [],
    eliteMatches: [],
    strongMatches: [],
  });

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const loadPipeline = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUserPipelineJobs();
      setPipelineData(data);
    } catch {
      // Fallback to prop jobs
      setPipelineData({
        savedJobs: jobs.filter((j) => j.is_saved && !j.applied),
        appliedJobs: jobs.filter((j) => j.applied),
        eliteMatches: jobs.filter((j) => (j.match_score || 0) >= 90 && !j.applied && !j.is_saved).slice(0, 15),
        strongMatches: jobs.filter((j) => (j.match_score || 0) >= 85 && (j.match_score || 0) < 90 && !j.applied && !j.is_saved).slice(0, 15),
      });
    } finally {
      setLoading(false);
    }
  }, [jobs]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  const handleCardSaveToggle = async (e: React.MouseEvent, job: Job) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    setActionLoadingId(job.id);
    try {
      const res = await toggleSaveJob(job.id);
      onSaveToggle(job.id, res.is_saved);
      await loadPipeline();
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") onRequireAuth?.();
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCardApply = async (e: React.MouseEvent, job: Job, unapply: boolean = false) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    setActionLoadingId(job.id);
    try {
      await markApplyJob(job.id, unapply);
      onApplySuccess(job.id);
      await loadPipeline();
      if (!unapply && job.apply_link) {
        window.open(job.apply_link, "_blank", "noopener,noreferrer");
      }
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") onRequireAuth?.();
    } finally {
      setActionLoadingId(null);
    }
  };

  const columns = [
    {
      id: "ready",
      title: "Elite Matches (90%+)",
      desc: "Top recommended fits",
      items: pipelineData.eliteMatches,
      accentBorder: "border-purple-200",
      accentBg: "bg-purple-50/50",
      badgeColor: "bg-purple-100 text-purple-700",
      type: "elite" as const,
    },
    {
      id: "saved",
      title: "Shortlisted & Saved",
      desc: "Bookmarked for custom application",
      items: pipelineData.savedJobs,
      accentBorder: "border-amber-200",
      accentBg: "bg-amber-50/30",
      badgeColor: "bg-amber-100 text-amber-700",
      type: "saved" as const,
    },
    {
      id: "applied",
      title: "Applications Dispatched",
      desc: "Applied via portal or recruiter email",
      items: pipelineData.appliedJobs,
      accentBorder: "border-emerald-200",
      accentBg: "bg-emerald-50/30",
      badgeColor: "bg-emerald-100 text-emerald-700",
      type: "applied" as const,
    },
    {
      id: "strong",
      title: "High Match Radar",
      desc: "85%+ Strong Technical Alignment",
      items: pipelineData.strongMatches,
      accentBorder: "border-purple-200",
      accentBg: "bg-purple-50/30",
      badgeColor: "bg-purple-100 text-purple-700",
      type: "strong" as const,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-['Outfit']">
            Career Pipeline & Application Tracker
          </h2>
          <p className="text-xs text-slate-500">
            Track opportunities through active stages and advance your job applications with 1 click
          </p>
        </div>

        <button
          onClick={loadPipeline}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-all shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Pipeline</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => (
          <div 
            key={col.id}
            className={`rounded-2xl border ${col.accentBorder} ${col.accentBg} bg-white p-4 flex flex-col min-h-[520px] max-h-[780px] shadow-sm`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-purple-100">
              <div>
                <h3 className="text-xs font-bold text-slate-800">{col.title}</h3>
                <p className="text-[10px] text-slate-400">{col.desc}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${col.badgeColor}`}>
                {col.items.length}
              </span>
            </div>

            {/* Column Cards List */}
            <div className="space-y-3 overflow-y-auto flex-1 pr-1">
              {col.items.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-center p-4 border border-dashed border-purple-100 rounded-xl bg-purple-50/20">
                  <span className="text-xs text-slate-400 font-medium">No jobs in this stage</span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {col.type === "saved" 
                      ? "Bookmark jobs to save them here" 
                      : col.type === "applied" 
                      ? "Applied jobs will be tracked here" 
                      : "Jobs matching target role appear here"}
                  </p>
                </div>
              ) : (
                col.items.map((job) => {
                  const isProcessing = actionLoadingId === job.id;
                  return (
                    <div
                      key={job.id}
                      onClick={() => onSelectJob(job)}
                      className="p-3.5 rounded-xl bg-white border border-purple-100 shadow-[0_2px_8px_-2px_rgba(124,58,237,0.06)] hover:border-purple-300 hover:shadow-[0_8px_16px_-4px_rgba(124,58,237,0.1)] transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-purple-700 transition-colors line-clamp-1">
                            {job.company}
                          </span>
                          <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded-md border border-purple-100 flex-shrink-0">
                            {job.match_score}%
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-slate-700 line-clamp-1 mb-2">
                          {job.role}
                        </p>

                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-2">
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-purple-500 flex-shrink-0" />
                            {job.location}
                          </span>
                        </div>

                        {job.skills && (
                          <p className="text-[10px] text-slate-500 truncate mb-2.5">
                            {job.skills}
                          </p>
                        )}
                      </div>

                      {/* Interactive Stage Action Buttons */}
                      <div className="flex items-center justify-between pt-2.5 border-t border-purple-50 mt-1">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {job.company_type || "Company"}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {col.type === "saved" && (
                            <>
                              <button
                                onClick={(e) => handleCardSaveToggle(e, job)}
                                disabled={isProcessing}
                                className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                                title="Remove from saved"
                              >
                                Saved
                              </button>
                              <button
                                onClick={(e) => handleCardApply(e, job)}
                                disabled={isProcessing}
                                className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-colors"
                              >
                                Apply
                              </button>
                            </>
                          )}

                          {col.type === "applied" && (
                            <>
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Applied
                              </span>
                              <button
                                onClick={(e) => handleCardApply(e, job, true)}
                                disabled={isProcessing}
                                className="p-1 rounded-md bg-purple-50 hover:bg-purple-100 text-slate-500 hover:text-purple-700 transition-colors"
                                title="Undo application status"
                              >
                                <RotateCcw className="w-3 h-3" />
                              </button>
                            </>
                          )}

                          {(col.type === "elite" || col.type === "strong") && (
                            <>
                              <button
                                onClick={(e) => handleCardSaveToggle(e, job)}
                                disabled={isProcessing}
                                className={`p-1 rounded-md border transition-colors ${
                                  job.is_saved
                                    ? "bg-amber-50 text-amber-600 border-amber-200"
                                    : "bg-purple-50/60 hover:bg-purple-100 text-slate-400 hover:text-purple-700 border-purple-100"
                                }`}
                                title="Save to pipeline"
                              >
                                <Bookmark className={`w-3 h-3 ${job.is_saved ? "fill-amber-500" : ""}`} />
                              </button>
                              <button
                                onClick={(e) => handleCardApply(e, job)}
                                disabled={isProcessing}
                                className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-colors"
                              >
                                Apply
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
