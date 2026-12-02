"use client";

import React, { useState } from "react";
import { 
  Sliders, 
  Sparkles, 
  Target, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  Save, 
  Flame,
  Award
} from "lucide-react";
import { UserPreference, updatePreferences } from "@/lib/api";

interface AIMatchRadarProps {
  preferences: UserPreference | null;
  onPreferencesUpdated: (p: UserPreference) => void;
  onRefreshData: () => void;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
}

export default function AIMatchRadar({
  preferences,
  onPreferencesUpdated,
  onRefreshData,
  isAuthenticated = false,
  onRequireAuth,
}: AIMatchRadarProps) {
  const [selectedRole, setSelectedRole] = useState(preferences?.target_role || "");
  const [locations, setLocations] = useState(preferences?.locations || "Chennai");
  const [experience, setExperience] = useState(preferences?.experience || "2 Years");
  const [emailAlerts, setEmailAlerts] = useState(preferences?.email_alerts ?? true);
  const [alertEmail, setAlertEmail] = useState(preferences?.alert_email || "");
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  React.useEffect(() => {
    if (preferences) {
      if (preferences.target_role) setSelectedRole(preferences.target_role);
      if (preferences.locations) setLocations(preferences.locations);
      if (preferences.experience) setExperience(preferences.experience);
      if (preferences.alert_email) setAlertEmail(preferences.alert_email);
    }
  }, [preferences]);

  const presets = [
    {
      id: "fastapi",
      name: "FastAPI Developer",
      skills: ["FastAPI", "Python", "Pydantic", "SQLAlchemy", "PostgreSQL", "Docker", "REST API"],
      accent: "text-purple-700 bg-purple-50 border-purple-200",
    },
    {
      id: "flutter",
      name: "Flutter Developer",
      skills: ["Flutter", "Dart", "BLoC", "Provider", "REST APIs", "Firebase", "State Management"],
      accent: "text-purple-700 bg-purple-50 border-purple-200",
    },
    {
      id: "react",
      name: "React.js Developer",
      skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Redux", "Hooks", "JavaScript"],
      accent: "text-purple-700 bg-purple-50 border-purple-200",
    },
    {
      id: "fullstack",
      name: "Full Stack Developer",
      skills: ["FastAPI / Node.js", "React", "PostgreSQL", "Docker", "Redis", "System Design"],
      accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
  ];

  const handleSave = async () => {
    if (!isAuthenticated) {
      if (onRequireAuth) {
        onRequireAuth();
      } else {
        setAuthError("Please sign in or create an account to save custom match criteria.");
      }
      return;
    }

    setSaving(true);
    setAuthError(null);
    try {
      const updated = await updatePreferences({
        target_role: selectedRole,
        locations,
        experience,
        email_alerts: emailAlerts,
        alert_email: alertEmail,
      });
      onPreferencesUpdated(updated);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
      onRefreshData();
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") {
        onRequireAuth?.();
      } else {
        setAuthError(err.message || "Failed to update match profile");
      }
    } finally {
      setSaving(false);
    }
  };


  const currentPreset = presets.find((p) => p.name.toLowerCase().includes(selectedRole.toLowerCase().split(" ")[0])) || presets[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-purple-100 p-6 shadow-[0_2px_12px_-4px_rgba(124,58,237,0.06)] relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
                <Target className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">
                AI Match Matrix & Tuning
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 max-w-xl">
              Configure how the background engine scores candidate opportunities. Match scores evaluate exact skill overlap, location constraints, and targeted years of experience.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 hover:shadow-purple-600/30 transition-all"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Saved & Recalculated!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Match Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preset Role Selectors */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Quick Career Presets
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {presets.map((preset) => {
            const isSelected = selectedRole.toLowerCase() === preset.name.toLowerCase();
            return (
              <div
                key={preset.id}
                onClick={() => setSelectedRole(preset.name)}
                className={`p-4 rounded-2xl transition-all cursor-pointer ${
                  isSelected
                    ? "bg-purple-50/70 border-2 border-purple-600 shadow-md shadow-purple-500/10"
                    : "bg-white border border-purple-100 hover:border-purple-300 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold ${isSelected ? "text-purple-900" : "text-slate-800"}`}>
                    {preset.name}
                  </span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-purple-600" />
                  )}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {preset.skills.slice(0, 4).map((s, i) => (
                    <span
                      key={i}
                      className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-white text-purple-700 border border-purple-100"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Config Form & Weights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Parameters */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-purple-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-purple-50">
            Target Matching Parameters
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Target Role Title
            </label>
            <input
              type="text"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs text-slate-900 font-semibold outline-none focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Target Location
              </label>
              <input
                type="text"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs text-slate-900 font-semibold outline-none focus:bg-white transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Target Experience
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs text-slate-900 font-semibold outline-none focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Alert Email (HR Direct Matches)
            </label>
            <input
              type="email"
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs text-slate-900 font-semibold outline-none focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="emailAlerts"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
            />
            <label htmlFor="emailAlerts" className="text-xs text-slate-700 font-semibold cursor-pointer">
              Send instant email digest when fresh 90%+ match jobs are discovered
            </label>
          </div>
        </div>

        {/* Right Form: Match Weight Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-purple-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-purple-50">
            Semantic Scoring Weights
          </h3>

          <div className="space-y-4 pt-1">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Core Tech Stack Alignment</span>
                <span className="text-purple-700 font-bold">50%</span>
              </div>
              <div className="w-full bg-purple-100 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full w-1/2" />
              </div>
            </div>


            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Location Alignment (Chennai / Remote)</span>
                <span className="text-purple-700 font-bold">25%</span>
              </div>
              <div className="w-full bg-purple-100 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full w-1/4" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Experience Fit (0-3 Years)</span>
                <span className="text-purple-700 font-bold">15%</span>
              </div>
              <div className="w-full bg-purple-100 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full w-[15%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Freshness Recency (&lt;24 hours)</span>
                <span className="text-purple-700 font-bold">10%</span>
              </div>
              <div className="w-full bg-purple-100 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full w-[10%]" />
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 mt-4">
            <span className="text-[11px] font-bold text-purple-900 block mb-1">
              Active Evaluation Stack:
            </span>
            <div className="flex flex-wrap gap-1">
              {currentPreset.skills.map((s, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white text-purple-700 border border-purple-100"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
