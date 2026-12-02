"use client";

import React, { useState } from "react";
import { 
  Settings as SettingsIcon, 
  KeyRound, 
  Bell, 
  Smartphone, 
  ShieldCheck, 
  Monitor, 
  Sun, 
  Moon, 
  Globe, 
  Check, 
  Save,
  Radio,
  Sliders,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { User, UserPreference, savePreferences } from "@/lib/api";

interface SettingsViewProps {
  user: User | null;
  preferences: UserPreference | null;
  onPreferencesUpdated: (p: UserPreference) => void;
  onOpenMissionControl?: () => void;
}

export default function SettingsView({
  user,
  preferences,
  onPreferencesUpdated,
  onOpenMissionControl,
}: SettingsViewProps) {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("dark");
  const [language, setLanguage] = useState("English");
  const [emailAlerts, setEmailAlerts] = useState(preferences?.email_alerts ?? true);
  const [mobileAlerts, setMobileAlerts] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (!oldPassword || !newPassword) {
      setPasswordStatus({ type: "error", message: "Please fill in all password fields." });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordStatus({ type: "error", message: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: "error", message: "New passwords do not match." });
      return;
    }

    try {
      setIsChangingPassword(true);
      const { changePassword } = await import("@/lib/api");
      const res = await changePassword(oldPassword, newPassword);
      setPasswordStatus({ type: "success", message: res.message || "Password updated successfully!" });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setShowPasswordForm(false);
        setPasswordStatus(null);
      }, 2500);
    } catch (err: any) {
      setPasswordStatus({ type: "error", message: err.message || "Failed to update password." });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSave = async () => {
    if (preferences) {
      try {
        const updated = await savePreferences({
          target_role: preferences.target_role,
          locations: preferences.locations,
          experience: preferences.experience,
          auto_apply: preferences.auto_apply,
          email_alerts: emailAlerts,
          alert_email: preferences.alert_email,
        });
        onPreferencesUpdated(updated);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
      } catch {}
    } else {
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2">
        <SettingsIcon className="w-5 h-5 text-purple-400" />
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
          Settings
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Account Settings & Privacy (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Account Settings Card */}
          <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-[#1c173a]">
              Account Settings
            </h3>

            <div className="space-y-3">
              {/* Change Password */}
              <div className="rounded-xl bg-[#14102e] border border-[#231a4c] overflow-hidden transition-all">
                <div className="flex items-center justify-between p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#1c1540] border border-[#2d2260] flex items-center justify-center text-purple-300">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Change Password</p>
                      <p className="text-[10px] text-[#8a88a6]">Update your account password</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(!showPasswordForm);
                      setPasswordStatus(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1a143b] hover:bg-[#251d52] border border-purple-500/20 text-purple-300 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    {showPasswordForm ? "Cancel" : "Update"}
                  </button>
                </div>

                {showPasswordForm && (
                  <form onSubmit={handlePasswordSubmit} className="p-3.5 pt-0 border-t border-[#1e173e] mt-1 space-y-3">
                    {passwordStatus && (
                      <div
                        className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium border ${
                          passwordStatus.type === "success"
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                            : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                        }`}
                      >
                        {passwordStatus.type === "success" ? (
                          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        )}
                        <span>{passwordStatus.message}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[11px] text-[#8a88a6] font-medium">Current Password</label>
                      <input
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        placeholder="Enter current password"
                        required
                        className="w-full px-3 py-2 rounded-xl bg-[#0c0a1d] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] text-[#8a88a6] font-medium">New Password</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          required
                          className="w-full px-3 py-2 rounded-xl bg-[#0c0a1d] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-[#8a88a6] font-medium">Confirm New Password</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter new password"
                          required
                          className="w-full px-3 py-2 rounded-xl bg-[#0c0a1d] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={isChangingPassword}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/40 cursor-pointer disabled:opacity-60 transition-all"
                      >
                        {isChangingPassword ? (
                          <span>Updating...</span>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Password</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Email Notifications */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#14102e] border border-[#231a4c]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1c1540] border border-[#2d2260] flex items-center justify-center text-purple-300">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Email Notifications</p>
                    <p className="text-[10px] text-[#8a88a6]">Receive instant alerts for 85%+ matched roles</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </div>

              {/* Mobile Notifications */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#14102e] border border-[#231a4c]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1c1540] border border-[#2d2260] flex items-center justify-center text-purple-300">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Mobile Notifications</p>
                    <p className="text-[10px] text-[#8a88a6]">Manage SMS and push notifications</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={mobileAlerts}
                  onChange={(e) => setMobileAlerts(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Privacy & Security Card */}
          <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-[#1c173a]">
              Privacy & Security
            </h3>

            <div className="space-y-3">
              {/* 2FA */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#14102e] border border-[#231a4c]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1c1540] border border-[#2d2260] flex items-center justify-center text-purple-300">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Two-Factor Authentication</p>
                    <p className="text-[10px] text-[#8a88a6]">Add an extra layer of security</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactor}
                  onChange={(e) => setTwoFactor(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </div>

              {/* Active Sessions */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#14102e] border border-[#231a4c]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1c1540] border border-[#2d2260] flex items-center justify-center text-purple-300">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Active Sessions</p>
                    <p className="text-[10px] text-[#8a88a6]">1 Active session (Chrome on Windows)</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Current
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Appearance & Language (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Appearance Card */}
          <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-[#1c173a]">
              Appearance
            </h3>

            <div>
              <p className="text-xs text-[#8a88a6] mb-2 font-medium">Theme</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "light" as const, label: "Light", icon: Sun },
                  { id: "dark" as const, label: "Dark", icon: Moon },
                  { id: "system" as const, label: "System", icon: Monitor },
                ].map((t) => {
                  const Icon = t.icon;
                  const isCurrent = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/40 border border-purple-400/40"
                          : "bg-[#14102e] text-[#8a88a6] hover:text-white border border-[#231a4c]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Language Card */}
          <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-[#1c173a]">
              Language
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#8a88a6] font-medium">
                Interface Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white outline-none cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Español</option>
                <option value="German">Deutsch</option>
                <option value="French">Français</option>
              </select>
            </div>
          </div>

          {/* Save Changes Button */}
          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-900/50 hover:shadow-[0_0_25px_rgba(168,85,247,0.7)] transition-all cursor-pointer"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Changes Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
