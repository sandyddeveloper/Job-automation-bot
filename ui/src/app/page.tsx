"use client";

import React, { useState, useEffect, useCallback } from "react";
import Sidebar, { NavTab } from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import HeroRefreshCard from "@/components/HeroRefreshCard";
import BottomBanner from "@/components/BottomBanner";
import RightSidebar from "@/components/RightSidebar";
import FilterBar, { LayoutMode } from "@/components/FilterBar";
import JobCard from "@/components/JobCard";
import JobTableView from "@/components/JobTableView";
import SavedJobsView from "@/components/SavedJobsView";
import ApplicationsView from "@/components/ApplicationsView";
import ProfileView from "@/components/ProfileView";
import SettingsView from "@/components/SettingsView";
import JobDetailModal from "@/components/JobDetailModal";
import ApplyJobModal from "@/components/ApplyJobModal";
import PreferencesModal from "@/components/PreferencesModal";
import AuthModal from "@/components/AuthModal";
import ScrapeLaunchModal from "@/components/ScrapeLaunchModal";
import EmptyState from "@/components/EmptyState";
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
import { 
  Sparkles, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  RefreshCw,
  Search,
  Bookmark,
  CheckCircle2
} from "lucide-react";

export default function DashboardPage() {
  const [currentTab, setCurrentTab] = useState<NavTab>("home");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("grid");

  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<JobStats>({
    total_jobs: 0,
    matched_jobs: 0,
    applied_jobs: 0,
    saved_jobs: 0,
    fresh_today: 0,
    high_match_jobs: 0,
  });
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreference | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [appliedOnly, setAppliedOnly] = useState(false);
  const [emailOnly, setEmailOnly] = useState(false);
  const [userOnly, setUserOnly] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applyModalJob, setApplyModalJob] = useState<Job | null>(null);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isScrapeLaunchOpen, setIsScrapeLaunchOpen] = useState(false);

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
        setPreferences(null);
      }
    }
    loadUserSession();
  }, []);

  // Fetch jobs & stats
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const isSavedTab = currentTab === "saved";
      const isAppliedTab = currentTab === "applications";

      const [statsData, jobsData] = await Promise.all([
        fetchJobStats(userOnly),
        fetchJobs({
          q: searchQuery,
          company_type: selectedTier || undefined,
          min_score: minScore > 0 ? minScore : undefined,
          saved_only: savedOnly || isSavedTab,
          applied_only: appliedOnly || isAppliedTab,
          user_only: userOnly,
          page: page,
          size: currentTab === "home" ? 10 : 24,
        }),
      ]);
      setStats(statsData);

      let filteredItems = jobsData.items;
      if (emailOnly) {
        filteredItems = filteredItems.filter((j) => Boolean(j.hr_email));
      }
      setJobs(filteredItems);
      setTotalPages(jobsData.pages || 1);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedTier, minScore, savedOnly, appliedOnly, emailOnly, userOnly, page, currentTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedTier("");
    setMinScore(0);
    setSavedOnly(false);
    setAppliedOnly(false);
    setEmailOnly(false);
    setPage(1);
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(jobs, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `jobs_export_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    setPreferences(null);
    loadData();
  };

  const activeRoleName = user?.target_role || preferences?.target_role || "Software Developer";

  return (
    <div className="min-h-screen bg-[#080713] text-white flex flex-row w-full relative selection:bg-purple-900 selection:text-purple-100 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* 1. Left Navigation Sidebar (230px, Obsidian Dark Theme) */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          if (tab === "saved") {
            setSavedOnly(true);
          } else {
            setSavedOnly(false);
          }
        }}
        savedCount={stats.saved_jobs}
        appliedCount={stats.applied_jobs}
      />

      {/* 2. Main Content Stream */}
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden min-h-screen">
        {/* Top Header Navbar (Greeting + Right Profile & Notification Pill) */}
        <Navbar
          user={user}
          activeRole={activeRoleName}
          onOpenPreferences={() => setIsPreferencesOpen(true)}
          onOpenAuth={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
          onRefreshJobs={loadData}
        />

        {/* Tab Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-5 sm:pb-6">
          {/* TAB 1: HOME (Screen 3: Dashboard / Home Page) */}
          {currentTab === "home" && (
            <div className="space-y-6">
              {/* 2-Column Grid: Center Stream (8 Cols) & Right Column (4 Cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Center Stream (8 Cols) */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  {/* Hero Refresh Card */}
                  <HeroRefreshCard onRefresh={loadData} isLoading={loading} />

                  {/* Section Header: Recommended Jobs */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400 fill-purple-400/20" />
                      <h2 className="text-base sm:text-lg font-bold text-white tracking-tight font-['Outfit']">
                        Recommended Jobs
                      </h2>
                    </div>
                    <button 
                      onClick={() => setCurrentTab("jobs")}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#8a88a6] hover:text-purple-300 transition-colors cursor-pointer group"
                    >
                      <span>View All</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  {/* Recommended Jobs List (Exact 3 cards like Figma) */}
                  {loading ? (
                    <div className="space-y-3.5">
                      {[1, 2, 3].map((n) => (
                        <div 
                          key={n} 
                          className="h-32 rounded-2xl bg-[#0e0c22] border border-[#1e193e] animate-pulse p-5 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#1a143b]" />
                            <div className="space-y-2">
                              <div className="w-40 h-4 bg-[#1a143b] rounded-md" />
                              <div className="w-24 h-3 bg-[#151030] rounded-md" />
                            </div>
                          </div>
                          <div className="w-24 h-9 bg-[#1a143b] rounded-xl" />
                        </div>
                      ))}
                    </div>
                  ) : jobs.length === 0 ? (
                    <EmptyState
                      type="search"
                      onAction={() => setIsScrapeLaunchOpen(true)}
                      actionText="Launch Live Scrapers"
                    />
                  ) : (
                    <div className="space-y-3.5">
                      {jobs.slice(0, 3).map((job) => (
                        <JobCard
                          key={job.id}
                          job={job}
                          onSelectJob={setSelectedJob}
                          onApplySuccess={handleApplySuccess}
                          onSaveToggle={handleSaveToggle}
                          isAuthenticated={Boolean(user)}
                          onRequireAuth={() => setIsAuthOpen(true)}
                          onOpenApplyModal={(j) => setApplyModalJob(j)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column (4 Cols): Your Goal, Keep going, Quick Actions */}
                <div className="lg:col-span-4">
                  <RightSidebar
                    user={user}
                    preferences={preferences}
                    onOpenPreferences={() => setIsPreferencesOpen(true)}
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onLogout={handleLogout}
                    onNavigateTab={(tab) => {
                      setCurrentTab(tab);
                      if (tab === "saved") setSavedOnly(true);
                    }}
                    showHeader={false}
                  />
                </div>
              </div>

              {/* Full-Width Bottom Banner: Stretches all the way across to the right edge */}
              <div className="w-full">
                <BottomBanner />
              </div>
            </div>
          )}

          {/* TAB 2: JOBS (Screen 4: Jobs Listing Page) */}
          {currentTab === "jobs" && (
            <div className="space-y-6">
              {/* Header Title */}
              <div className="flex items-center gap-2 pb-1">
                <Search className="w-5 h-5 text-purple-400" />
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
                  Jobs
                </h1>
              </div>

              {/* Filter Bar */}
              <FilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedTier={selectedTier}
                onTierChange={setSelectedTier}
                minScore={minScore}
                onMinScoreChange={setMinScore}
                savedOnly={savedOnly}
                onToggleSavedOnly={() => setSavedOnly(!savedOnly)}
                appliedOnly={appliedOnly}
                onToggleAppliedOnly={() => setAppliedOnly(!appliedOnly)}
                emailOnly={emailOnly}
                onToggleEmailOnly={() => setEmailOnly(!emailOnly)}
                onResetFilters={handleResetFilters}
                totalFilteredCount={jobs.length}
                layoutMode={layoutMode}
                onLayoutChange={setLayoutMode}
                onExportData={handleExportData}
                activeRole={activeRoleName}
                userOnly={userOnly}
                onToggleUserOnly={() => setUserOnly(!userOnly)}
                isAuthenticated={Boolean(user)}
                onOpenAuth={() => setIsAuthOpen(true)}
              />

              {loading ? (
                <div className="py-24 text-center">
                  <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-xs font-bold text-[#8a88a6]">Indexing live opportunities...</p>
                </div>
              ) : jobs.length === 0 ? (
                <EmptyState
                  type="search"
                  onAction={handleResetFilters}
                  actionText="Reset Filters"
                />
              ) : layoutMode === "table" ? (
                <JobTableView
                  jobs={jobs}
                  onSelectJob={setSelectedJob}
                  onApplySuccess={handleApplySuccess}
                  onSaveToggle={handleSaveToggle}
                  isAuthenticated={Boolean(user)}
                  onRequireAuth={() => setIsAuthOpen(true)}
                />
              ) : (
                <div className="space-y-3.5">
                  {jobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      onSelectJob={setSelectedJob}
                      onApplySuccess={handleApplySuccess}
                      onSaveToggle={handleSaveToggle}
                      isAuthenticated={Boolean(user)}
                      onRequireAuth={() => setIsAuthOpen(true)}
                      onOpenApplyModal={(j) => setApplyModalJob(j)}
                    />
                  ))}
                </div>
              )}

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8 pt-4 border-t border-[#1c173a]">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-xl bg-[#0e0c22] hover:bg-[#161233] disabled:opacity-40 text-[#8a88a6] border border-[#1e193e] transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-semibold text-[#8a88a6] px-3">
                    Page <strong className="text-purple-400">{page}</strong> of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-xl bg-[#0e0c22] hover:bg-[#161233] disabled:opacity-40 text-[#8a88a6] border border-[#1e193e] transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAVED JOBS (Screen 7) */}
          {currentTab === "saved" && (
            <SavedJobsView
              jobs={jobs}
              onSelectJob={setSelectedJob}
              onApplySuccess={handleApplySuccess}
              onSaveToggle={handleSaveToggle}
              isAuthenticated={Boolean(user)}
              onRequireAuth={() => setIsAuthOpen(true)}
              onBrowseJobs={() => setCurrentTab("jobs")}
              onOpenApplyModal={(j) => setApplyModalJob(j)}
            />
          )}

          {/* TAB 4: APPLICATIONS (Screen 8) */}
          {currentTab === "applications" && (
            <ApplicationsView
              jobs={jobs}
              onSelectJob={setSelectedJob}
              onExploreJobs={() => setCurrentTab("jobs")}
            />
          )}

          {/* TAB 5: PROFILE (Screen 9) */}
          {currentTab === "profile" && (
            <ProfileView
              user={user}
              preferences={preferences}
              onPreferencesUpdated={(p) => {
                setPreferences(p);
                if (user && p.target_role) {
                  setUser({ ...user, target_role: p.target_role });
                }
                loadData();
              }}
              onOpenPreferencesModal={() => setIsPreferencesOpen(true)}
              onUserUpdated={(u) => {
                setUser(u);
                loadData();
              }}
            />
          )}

          {/* TAB 6: SETTINGS (Screen 10) */}
          {currentTab === "settings" && (
            <SettingsView
              user={user}
              preferences={preferences}
              onPreferencesUpdated={(p) => {
                setPreferences(p);
                loadData();
              }}
              onOpenMissionControl={() => setIsScrapeLaunchOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      {/* Screen 6: Multi-Step Application Modal */}
      <ApplyJobModal
        job={applyModalJob}
        isOpen={Boolean(applyModalJob)}
        onClose={() => setApplyModalJob(null)}
        onApplySuccess={handleApplySuccess}
        defaultName={user?.full_name || "Santhosh Raj"}
        defaultEmail={user?.email || "santhoshraj@gmail.com"}
        isAuthenticated={Boolean(user)}
        onRequireAuth={() => setIsAuthOpen(true)}
      />

      {/* Screen 5: Job Details Modal */}
      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onApplySuccess={handleApplySuccess}
        onSaveToggle={handleSaveToggle}
        candidateName={user?.full_name || user?.email?.split("@")[0] || "Santhosh Raj"}
        candidateEmail={user?.email || preferences?.alert_email || "santhoshraj@gmail.com"}
        isAuthenticated={Boolean(user)}
        onRequireAuth={() => setIsAuthOpen(true)}
        onOpenApplyModal={(j) => setApplyModalJob(j)}
      />

      {/* Screen 1 & 2: Login and Sign Up Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={async (u: User) => {
          setUser(u);
          try {
            const p = await fetchPreferences();
            setPreferences(p);
          } catch {}
          setIsAuthOpen(false);
          loadData();
        }}
      />

      {/* Goal & Preferences Modal */}
      <PreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        initialPreferences={preferences}
        onPreferencesUpdated={(p: UserPreference) => {
          setPreferences(p);
          if (user && p.target_role) {
            setUser({ ...user, target_role: p.target_role });
          }
          loadData();
        }}
      />

      {/* Scraper Mission Launch Modal */}
      <ScrapeLaunchModal
        isOpen={isScrapeLaunchOpen}
        onClose={() => setIsScrapeLaunchOpen(false)}
        currentRole={activeRoleName}
        defaultEmail={user?.email || preferences?.alert_email || ""}
        onScrapeStarted={(newRole) => {
          if (preferences) {
            setPreferences({ ...preferences, target_role: newRole });
          }
        }}
        onScrapeSuccess={() => {
          loadData();
        }}
      />
    </div>
  );
}
