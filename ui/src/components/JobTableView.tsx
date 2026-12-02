"use client";

import React, { useState } from "react";
import { 
  Building, 
  MapPin, 
  Mail, 
  ExternalLink, 
  Bookmark, 
  Check, 
  Copy, 
  Sparkles,
  ArrowUpDown,
  CheckCircle2
} from "lucide-react";
import { Job, toggleSaveJob, markApplyJob } from "@/lib/api";

interface JobTableViewProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onApplySuccess: (jobId: number) => void;
  onSaveToggle: (jobId: number, isSaved: boolean) => void;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
}

export default function JobTableView({
  jobs,
  onSelectJob,
  onApplySuccess,
  onSaveToggle,
  isAuthenticated = false,
  onRequireAuth,
}: JobTableViewProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const copyEmail = (e: React.MouseEvent, email: string, id: number) => {
    e.stopPropagation();
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleSave = async (e: React.MouseEvent, job: Job) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    try {
      const res = await toggleSaveJob(job.id);
      onSaveToggle(job.id, res.is_saved);
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") onRequireAuth?.();
    }
  };

  const handleApply = async (e: React.MouseEvent, job: Job) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    try {
      await markApplyJob(job.id);
      onApplySuccess(job.id);
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") onRequireAuth?.();
    }
    if (job.apply_link) {
      window.open(job.apply_link, "_blank", "noopener,noreferrer");
    }
  };


  return (
    <div className="bg-white rounded-2xl border border-purple-100 shadow-[0_2px_12px_-4px_rgba(124,58,237,0.06)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-purple-100 bg-purple-50/60 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Match</th>
              <th className="py-3.5 px-4">Company & Tier</th>
              <th className="py-3.5 px-4">Role Title & Stack</th>
              <th className="py-3.5 px-4">Location</th>
              <th className="py-3.5 px-4">HR Contact</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50">
            {jobs.map((job) => {
              const score = job.match_score || 75;
              const isHigh = score >= 90;
              const isMid = score >= 80;
              const tier = job.company_type || "Startup";

              return (
                <tr
                  key={job.id}
                  onClick={() => onSelectJob(job)}
                  className="hover:bg-purple-50/40 transition-colors cursor-pointer group"
                >
                  {/* Match Score */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-xs ${
                        isHigh ? "text-emerald-600" : isMid ? "text-purple-700" : "text-amber-600"
                      }`}>
                        {score}%
                      </span>
                      <div className="w-14 h-1.5 rounded-full bg-purple-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isHigh ? "bg-emerald-500" : isMid ? "bg-purple-600" : "bg-amber-500"
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Company & Tier */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                        {job.company.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 block text-xs group-hover:text-purple-700 transition-colors">
                          {job.company}
                        </span>
                        <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-100">
                          {tier}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Role Title & Skills */}
                  <td className="py-3.5 px-4">
                    <div className="max-w-md">
                      <span className="font-bold text-slate-900 block group-hover:text-purple-700 transition-colors">
                        {job.role}
                      </span>
                      {job.skills && (
                        <span className="text-[10px] text-slate-500 truncate block mt-0.5">
                          {job.skills}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Location & Experience */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="text-slate-700 block text-[11px] font-medium">{job.location}</span>
                    <span className="text-[10px] text-slate-400">{job.experience || "Not specified"}</span>
                  </td>

                  {/* HR Contact */}
                  <td className="py-3.5 px-4">
                    {job.hr_email ? (
                      <button
                        onClick={(e) => copyEmail(e, job.hr_email!, job.id)}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-mono transition-colors"
                        title="Copy HR Email"
                      >
                        <Mail className="w-3 h-3 text-purple-600" />
                        <span className="truncate max-w-[140px]">{job.hr_email}</span>
                        {copiedId === job.id ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-slate-400" />
                        )}
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium italic">Apply via portal</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={(e) => handleToggleSave(e, job)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          job.is_saved
                            ? "bg-amber-50 text-amber-600 border-amber-200"
                            : "bg-purple-50/60 hover:bg-purple-100 text-slate-400 hover:text-purple-700 border-purple-100"
                        }`}
                        title={job.is_saved ? "Remove from saved" : "Save job"}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${job.is_saved ? "fill-amber-500" : ""}`} />
                      </button>

                      {job.applied ? (
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
                          Applied
                        </span>
                      ) : (
                        <button
                          onClick={(e) => handleApply(e, job)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-all"
                        >
                          <span>Apply</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
