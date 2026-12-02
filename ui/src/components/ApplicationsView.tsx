"use client";

import React, { useState, useEffect } from "react";
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Calendar, 
  ChevronRight,
  ExternalLink,
  RefreshCw
} from "lucide-react";
import { Job, JobApplication, fetchUserApplications, updateApplicationStatus } from "@/lib/api";
import EmptyState from "@/components/EmptyState";

interface ApplicationsViewProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onExploreJobs: () => void;
}

export default function ApplicationsView({
  jobs,
  onSelectJob,
  onExploreJobs,
}: ApplicationsViewProps) {
  const [activeTab, setActiveTab] = useState<"applied" | "shortlisted" | "rejected">("applied");
  const [liveApplications, setLiveApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadApplications = async () => {
    try {
      setIsLoading(true);
      const apps = await fetchUserApplications();
      setLiveApplications(apps);
    } catch {
      // Fallback to jobs with applied=true
      const fallbackApps: JobApplication[] = jobs
        .filter((j) => j.applied)
        .map((j) => ({
          id: j.id,
          job_id: j.id,
          company: j.company,
          role: j.role,
          location: j.location,
          experience: j.experience,
          salary: j.salary,
          skills: j.skills,
          match_score: j.match_score,
          hr_email: j.hr_email,
          apply_link: j.apply_link,
          posted_date: j.posted_date,
          company_type: j.company_type,
          status: "Under Review",
          applied_at: "Recently",
        }));
      setLiveApplications(fallbackApps);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [jobs]);

  const getStatusBadge = (statusStr: string) => {
    const s = (statusStr || "").toLowerCase();
    if (s.includes("shortlist")) {
      return {
        label: "Shortlisted",
        color: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
        tab: "shortlisted",
      };
    }
    if (s.includes("interview")) {
      return {
        label: "Interview Scheduled",
        color: "bg-purple-500/10 text-purple-300 border-purple-500/30",
        tab: "applied",
      };
    }
    if (s.includes("reject")) {
      return {
        label: "Rejected",
        color: "bg-rose-500/10 text-rose-300 border-rose-500/30",
        tab: "rejected",
      };
    }
    return {
      label: "Under Review",
      color: "bg-amber-500/10 text-amber-300 border-amber-500/30",
      tab: "applied",
    };
  };

  const shortlistedCount = liveApplications.filter((a) =>
    (a.status || "").toLowerCase().includes("shortlist")
  ).length;

  const rejectedCount = liveApplications.filter((a) =>
    (a.status || "").toLowerCase().includes("reject")
  ).length;

  const filteredApps = liveApplications.filter((app) => {
    const s = (app.status || "").toLowerCase();
    if (activeTab === "shortlisted") return s.includes("shortlist");
    if (activeTab === "rejected") return s.includes("reject");
    return true; // "applied" shows all applied
  });

  const handleOpenJob = (app: JobApplication) => {
    const matchedJob = jobs.find((j) => j.id === app.job_id);
    if (matchedJob) {
      onSelectJob(matchedJob);
    } else {
      onSelectJob({
        id: app.job_id,
        company: app.company,
        role: app.role,
        location: app.location,
        experience: app.experience || "Not Disclosed",
        salary: app.salary || "Not Disclosed",
        skills: app.skills || "",
        match_score: app.match_score,
        hr_email: app.hr_email || null,
        apply_link: app.apply_link || "",
        posted_date: app.posted_date || "",
        source: "Application Tracker",
        company_type: app.company_type || "Startup",
        applied: true,
        is_saved: false,
      });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-400" />
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
            My Applications
          </h1>
        </div>
        <button
          onClick={loadApplications}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161233] hover:bg-[#201a47] border border-[#2d2260] text-purple-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
          title="Refresh Applications"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs (Matching Screen 8) */}
      <div className="flex items-center gap-2 border-b border-[#1c173a] pb-2">
        <button
          onClick={() => setActiveTab("applied")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "applied"
              ? "bg-[#181338] text-white border border-purple-500/30 shadow-sm"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <span>Applied Jobs ({liveApplications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("shortlisted")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "shortlisted"
              ? "bg-[#181338] text-white border border-purple-500/30 shadow-sm"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <span>Shortlisted ({shortlistedCount})</span>
        </button>

        <button
          onClick={() => setActiveTab("rejected")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "rejected"
              ? "bg-[#181338] text-white border border-purple-500/30 shadow-sm"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <span>Rejected ({rejectedCount})</span>
        </button>
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <EmptyState
          type="applications"
          onAction={onExploreJobs}
          actionText="Explore Jobs"
        />
      ) : (
        <div className="space-y-3">
          {filteredApps.map((app) => {
            const status = getStatusBadge(app.status);
            const initials = app.company
              ? app.company.slice(0, 2).toUpperCase()
              : "CO";

            return (
              <div
                key={app.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0e0c22] border border-[#1e193e] hover:border-[#382b75] transition-all"
              >
                <div className="flex items-center gap-4">
                  {/* Company Avatar */}
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1d1640] to-[#120d2a] border border-[#2d235e] text-white font-extrabold text-sm flex items-center justify-center flex-shrink-0">
                    {initials}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white font-['Outfit']">
                      {app.role}
                    </h3>
                    <p className="text-xs text-[#8a88a6] mt-0.5">
                      {app.company} • Applied on {app.applied_at || "Recently"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  {/* Status Badge */}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${status.color}`}
                  >
                    {status.label}
                  </span>

                  {/* View Button */}
                  <button
                    onClick={() => handleOpenJob(app)}
                    className="px-4 py-1.5 rounded-xl bg-[#161233] hover:bg-[#201a47] border border-[#2d2260] text-purple-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

