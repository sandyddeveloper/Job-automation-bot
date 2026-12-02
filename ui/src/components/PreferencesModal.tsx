"use client";

import React, { useState, useEffect } from "react";
import { X, SlidersHorizontal, Check, Bell, Zap, MapPin, Briefcase } from "lucide-react";
import { UserPreference, updatePreferences } from "@/lib/api";

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPreferences: UserPreference | null;
  onPreferencesUpdated: (newPref: UserPreference) => void;
}

export default function PreferencesModal({
  isOpen,
  onClose,
  initialPreferences,
  onPreferencesUpdated,
}: PreferencesModalProps) {
  const [role, setRole] = useState(initialPreferences?.target_role || "");
  const [locations, setLocations] = useState(initialPreferences?.locations || "Chennai");
  const [experience, setExperience] = useState(initialPreferences?.experience || "2 Years");
  const [autoApply, setAutoApply] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [alertEmail, setAlertEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const rolePresets = [
    "FastAPI Developer",
    "Flutter Developer",
    "React Developer",
    "Full Stack Developer",
    "Node.js Developer",
    "Python Developer",
  ];

  useEffect(() => {
    if (initialPreferences) {
      setRole(initialPreferences.target_role || "");
      setLocations(initialPreferences.locations || "Chennai");
      setExperience(initialPreferences.experience || "2 Years");
      setAutoApply(initialPreferences.auto_apply || false);
      setEmailAlerts(initialPreferences.email_alerts !== false);
      setAlertEmail(initialPreferences.alert_email || "");
    }
  }, [initialPreferences]);

  if (!isOpen) return null;

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    try {
      const updated = await updatePreferences({
        target_role: role,
        locations,
        experience,
        auto_apply: autoApply,
        email_alerts: emailAlerts,
        alert_email: alertEmail,
      });
      onPreferencesUpdated(updated);
      onClose();
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") {
        setErrorMessage("Please sign in or create an account to persist your preferences.");
      } else {
        setErrorMessage(err.message || "Failed to update preferences");
      }
    } finally {
      setSaving(false);
    }
  };


  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg bg-white rounded-2xl border border-purple-100 p-6 sm:p-8 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-slate-500 hover:text-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 font-['Outfit']">
              Target Role & Bot Preferences
            </h3>
            <p className="text-xs text-slate-500">Tune crawler triggers and matching criteria</p>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-800 font-semibold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">

          {/* Target Role & Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Target Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
              placeholder="e.g. FastAPI Developer"
              required
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {rolePresets.map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md transition-colors ${
                    role === r
                      ? "bg-purple-600 text-white"
                      : "bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-100"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Location & Experience */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Location
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-purple-500" />
                <input
                  type="text"
                  value={locations}
                  onChange={(e) => setLocations(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Experience
              </label>
              <div className="relative">
                <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-purple-500" />
                <input
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Alert Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Notification Email
            </label>
            <input
              type="email"
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
              placeholder="e.g. dev@domain.com"
            />
          </div>

          {/* Automation Checkboxes */}
          <div className="space-y-2.5 pt-2 border-t border-purple-50">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 accent-purple-600 rounded"
              />
              <span className="text-xs font-semibold text-slate-700">
                Receive daily email report for jobs scoring ≥ 85%
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoApply}
                onChange={(e) => setAutoApply(e.target.checked)}
                className="w-4 h-4 accent-purple-600 rounded"
              />
              <span className="text-xs font-semibold text-slate-700">
                Enable auto-draft cover letters for 1-click apply
              </span>
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-purple-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 transition-all"
            >
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
