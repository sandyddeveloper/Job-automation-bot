"use client";

import React, { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import StatsCards from "@/components/StatsCards";
import FilterBar from "@/components/FilterBar";
import JobCard from "@/components/JobCard";
import JobDetailModal from "@/components/JobDetailModal";
import PreferencesModal from "@/components/PreferencesModal";
import AuthModal from "@/components/AuthModal";
import { 
  Job, 
  JobStats, 
  User, 
  UserPreference, 
  fetchJobs, 
  fetchJobStats, 
  fetchPreferences, 
  getMe, 
  clearAuthToken 
} from "@/lib/api";
import { Sparkles, Layers, AlertCircle, Bot } from "lucide-react";

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<JobStats>({
    total_jobs: 283,
    matched_jobs: 283,
    applied_jobs: 0,
    saved_jobs: 0,
    fresh_today: 40,
    high_match_jobs: 65,
  });
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreference | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [appliedOnly, setAppliedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Initial user & preferences load
  useEffect(() => {
    async function loadUserSession() {
      try {
        const currentUser = await getMe();
        if (currentUser) {
          setUser(currentUser);
        }
        const userPref = await fetchPreferences();
        setPreferences(userPref);
      } catch {
        // Fallback default preferences
        setPreferences({
          id: 1,
          user_id: 1,
          target_role: "FastAPI Developer",
          locations: "Chennai",
          experience: "2 Years",
          auto_apply: false,
          email_alerts: true,
          alert_email: "demo@jobauto.com",
        });
      }
    }
    loadUserSession();
  }, []);

  // Fetch jobs & stats
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, jobsData] = await Promise.all([
        fetchJobStats(),
        fetchJobs({
          q: searchQuery,
          company_type: selectedTier || undefined,
          min_score: minScore > 0 ? minScore : undefined,
          saved_only: savedOnly,
          applied_only: appliedOnly,
          page: page,
          size: 24,
        }),
      ]);
      setStats(statsData);
      setJobs(jobsData.items);
      setTotalPages(jobsData.pages || 1);
    } catch {
      // Fallback handled in api client
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedTier, minScore, savedOnly, appliedOnly, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedTier("");
    setMinScore(0);
    setSavedOnly(false);
    setAppliedOnly(false);
    setPage(1);
  };

  const handleApplySuccess = (jobId: number) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, applied: true } : j))
    );
    setStats((prev) => ({ ...prev, applied_jobs: prev.applied_jobs + 1 }));
  };

  const handleSaveToggle = (jobId: number, isSaved: boolean) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, is_saved: isSaved } : j))
    );
    setStats((prev) => ({
      ...prev,
      saved_jobs: isSaved ? prev.saved_jobs + 1 : Math.max(0, prev.saved_jobs - 1),
    }));
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    loadData();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white">
      {/* Navigation Bar */}
      <Navbar
        user={user}
        activeRole={preferences?.target_role || "FastAPI Developer"}
        onOpenPreferences={() => setIsPreferencesOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onRefreshJobs={loadData}
      />

      {/* Hero Banner & Dashboard Metrics */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Match Scoring & 5-Worker Scraping Engine</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-['Outfit']">
                Automated <span className="gradient-text-accent">Job Opportunities</span> Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-dim)]">Target Market:</span>
              <span className="px-3 py-1 rounded-lg bg-white/[0.04] text-xs font-semibold text-white border border-white/[0.08]">
                {preferences?.locations || "Chennai"} • {preferences?.experience || "2 Years Exp"}
              </span>
            </div>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-2xl">
            Live stream of indexed vacancies from LinkedIn, Indeed, Internshala, and ATS Unicorns, scored automatically against your profile.
          </p>
        </div>

        {/* 4 Glowing Metric Cards */}
        <StatsCards stats={stats} />

        {/* Search, Tier & Match Filters */}
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setPage(1);
          }}
          selectedTier={selectedTier}
          onTierChange={(tier) => {
            setSelectedTier(tier);
            setPage(1);
          }}
          minScore={minScore}
          onMinScoreChange={(score) => {
            setMinScore(score);
            setPage(1);
          }}
          savedOnly={savedOnly}
          onToggleSavedOnly={() => {
            setSavedOnly(!savedOnly);
            setPage(1);
          }}
          appliedOnly={appliedOnly}
          onToggleAppliedOnly={() => {
            setAppliedOnly(!appliedOnly);
            setPage(1);
          }}
          onResetFilters={handleResetFilters}
          totalFilteredCount={jobs.length}
        />

        {/* Jobs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-panel p-6 h-64 animate-pulse flex flex-col justify-between">
                <div className="flex justify-between">
                  <div className="w-12 h-12 bg-white/[0.05] rounded-xl" />
                  <div className="w-20 h-6 bg-white/[0.05] rounded-full" />
                </div>
                <div className="space-y-2">
                  <div className="w-3/4 h-5 bg-white/[0.05] rounded" />
                  <div className="w-1/2 h-4 bg-white/[0.05] rounded" />
                </div>
                <div className="w-full h-8 bg-white/[0.05] rounded-xl" />
              </div>
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSelectJob={(j) => setSelectedJob(j)}
                onApplySuccess={handleApplySuccess}
                onSaveToggle={handleSaveToggle}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="glass-panel p-12 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.03] text-[var(--text-dim)] border border-white/[0.08] flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1 font-['Outfit']">No Matching Vacancies Found</h3>
            <p className="text-xs text-[var(--text-dim)] mb-5">
              Try adjusting your search query, lowering your minimum match score filter, or resetting your tier filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/[0.03] hover:bg-white/[0.08] disabled:opacity-40 text-white border border-[var(--border-subtle)] transition-all"
            >
              Previous
            </button>
            <span className="text-xs text-[var(--text-muted)] px-3">
              Page <strong className="text-white">{page}</strong> of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/[0.03] hover:bg-white/[0.08] disabled:opacity-40 text-white border border-[var(--border-subtle)] transition-all"
            >
              Next
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onApplySuccess={handleApplySuccess}
        candidateName={user?.full_name || "Indhu S"}
      />

      <PreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        initialPreferences={preferences}
        onPreferencesUpdated={(newPref) => {
          setPreferences(newPref);
          loadData();
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(u) => {
          setUser(u);
          loadData();
        }}
      />
    </div>
  );
}
