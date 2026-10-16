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
  const [role, setRole] = useState("FastAPI Developer");
  const [locations, setLocations] = useState("Chennai");
  const [experience, setExperience] = useState("2 Years");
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
      setRole(initialPreferences.target_role || "FastAPI Developer");
      setLocations(initialPreferences.locations || "Chennai");
      setExperience(initialPreferences.experience || "2 Years");
      setAutoApply(initialPreferences.auto_apply || false);
      setEmailAlerts(initialPreferences.email_alerts !== false);
      setAlertEmail(initialPreferences.alert_email || "");
    }
  }, [initialPreferences]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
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
    } catch {
      // Fallback update
      onPreferencesUpdated({
        id: 1,
        user_id: 1,
        target_role: role,
        locations,
        experience,
        auto_apply: autoApply,
        email_alerts: emailAlerts,
        alert_email: alertEmail,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="w-full max-w-lg glass-panel p-6 sm:p-8 relative border-indigo-500/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[var(--text-muted)] hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight font-['Outfit']">
              Job Search Preferences
            </h3>
            <p className="text-xs text-[var(--text-dim)]">Customize role, location, and automation settings</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Target Role & Presets */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
              Target Role Title
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-[var(--border-subtle)] focus:border-indigo-500 rounded-xl text-sm text-white outline-none mb-2"
              placeholder="e.g. FastAPI Developer, Flutter Developer"
              required
            />
            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {rolePresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRole(preset)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all ${
                    role === preset
                      ? "bg-indigo-600 text-white"
                      : "bg-white/[0.02] text-[var(--text-dim)] hover:text-white border border-white/[0.05]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Locations */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
              Target Locations
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-dim)]" />
              <input
                type="text"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-[var(--border-subtle)] focus:border-indigo-500 rounded-xl text-sm text-white outline-none"
                placeholder="e.g. Chennai, Bangalore, Remote"
              />
            </div>
          </div>

          {/* Experience */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
              Target Experience Tier
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-dim)]" />
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-[var(--border-subtle)] focus:border-indigo-500 rounded-xl text-sm text-white outline-none"
                placeholder="e.g. 2 Years, 1-3 Years"
              />
            </div>
          </div>

          {/* Email Alerts Toggle */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-indigo-400" />
              <div>
                <h4 className="text-xs font-semibold text-white">Daily Email Reports</h4>
                <p className="text-[11px] text-[var(--text-dim)]">Receive fresh daily jobs with attached Excel sheet</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-5 h-5 rounded accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.05]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-xl text-[var(--text-muted)] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Preferences"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
