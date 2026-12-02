"use client";

import React, { useState } from "react";
import { Bookmark, Clock } from "lucide-react";
import { Job } from "@/lib/api";
import JobCard from "@/components/JobCard";
import EmptyState from "@/components/EmptyState";

interface SavedJobsViewProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onApplySuccess: (jobId: number) => void;
  onSaveToggle: (jobId: number, isSaved: boolean) => void;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onBrowseJobs: () => void;
  onOpenApplyModal?: (job: Job) => void;
}

export default function SavedJobsView({
  jobs,
  onSelectJob,
  onApplySuccess,
  onSaveToggle,
  isAuthenticated,
  onRequireAuth,
  onBrowseJobs,
  onOpenApplyModal,
}: SavedJobsViewProps) {
  const [activeTab, setActiveTab] = useState<"saved" | "recent">("saved");

  const savedJobs = jobs.filter((j) => j.is_saved);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2">
        <Bookmark className="w-5 h-5 text-purple-400 fill-purple-400" />
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
          Saved Jobs
        </h1>
      </div>

      {/* Tabs: Saved Jobs & Recently Viewed (Matching Screen 7) */}
      <div className="flex items-center gap-2 border-b border-[#1c173a] pb-2">
        <button
          onClick={() => setActiveTab("saved")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "saved"
              ? "bg-[#181338] text-white border border-purple-500/30 shadow-sm"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Saved Jobs ({savedJobs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("recent")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "recent"
              ? "bg-[#181338] text-white border border-purple-500/30 shadow-sm"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Recently Viewed</span>
        </button>
      </div>

      {/* Content */}
      {activeTab === "saved" ? (
        savedJobs.length === 0 ? (
          <EmptyState
            type="saved"
            onAction={onBrowseJobs}
            actionText="Browse Jobs"
          />
        ) : (
          <div className="space-y-3.5">
            {savedJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSelectJob={onSelectJob}
                onApplySuccess={onApplySuccess}
                onSaveToggle={onSaveToggle}
                isAuthenticated={isAuthenticated}
                onRequireAuth={onRequireAuth}
                onOpenApplyModal={onOpenApplyModal}
              />
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3.5">
          {jobs.slice(0, 3).map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onSelectJob={onSelectJob}
              onApplySuccess={onApplySuccess}
              onSaveToggle={onSaveToggle}
              isAuthenticated={isAuthenticated}
              onRequireAuth={onRequireAuth}
              onOpenApplyModal={onOpenApplyModal}
            />
          ))}
        </div>
      )}
    </div>
  );
}
