"use client";

import React, { useState } from "react";
import { 
  User as UserIcon, 
  Edit3, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  FileText, 
  CheckCircle2, 
  Sparkles,
  SlidersHorizontal,
  Save,
  X,
  AlertCircle
} from "lucide-react";
import { User, UserPreference, savePreferences, updateUserProfile } from "@/lib/api";

interface ProfileViewProps {
  user: User | null;
  preferences: UserPreference | null;
  onPreferencesUpdated: (p: UserPreference) => void;
  onOpenPreferencesModal: () => void;
  onUserUpdated?: (u: User) => void;
}

export default function ProfileView({
  user,
  preferences,
  onPreferencesUpdated,
  onOpenPreferencesModal,
  onUserUpdated,
}: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<"personal" | "preferences">("personal");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editStatus, setEditStatus] = useState<string | null>(null);

  // Form fields
  const [formName, setFormName] = useState(user?.full_name || "");
  const [formPhone, setFormPhone] = useState(user?.phone || "+91 98765 43210");
  const [formRole, setFormRole] = useState(user?.target_role || preferences?.target_role || "Software Developer");
  const [formLocation, setFormLocation] = useState(preferences?.locations || "Chennai");
  const [formSkills, setFormSkills] = useState(
    preferences?.skills || "Java, SQL, React, Spring Boot, Django, Flask, Git, Postman, Tailwind CSS"
  );
  const [formEducation, setFormEducation] = useState(
    preferences?.education || "BCA, SRM College, Meenambakkam, 2021-2024 • CGPA 8.3"
  );

  const openEditModal = () => {
    setFormName(user?.full_name || "");
    setFormPhone(user?.phone || "+91 98765 43210");
    setFormRole(user?.target_role || preferences?.target_role || "Software Developer");
    setFormLocation(preferences?.locations || "Chennai");
    setFormSkills(preferences?.skills || "Java, SQL, React, Spring Boot, Django, Flask, Git, Postman, Tailwind CSS");
    setFormEducation(preferences?.education || "BCA, SRM College, Meenambakkam, 2021-2024 • CGPA 8.3");
    setEditStatus(null);
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setEditStatus(null);
    try {
      const updatedUser = await updateUserProfile({
        full_name: formName,
        phone: formPhone,
        target_role: formRole,
        locations: formLocation,
        skills: formSkills,
        education: formEducation,
      });

      if (preferences) {
        const updatedPref = await savePreferences({
          ...preferences,
          target_role: formRole,
          locations: formLocation,
          skills: formSkills,
          education: formEducation,
          phone: formPhone,
        });
        onPreferencesUpdated(updatedPref);
      }

      if (onUserUpdated) {
        onUserUpdated(updatedUser);
      }
      setIsEditModalOpen(false);
    } catch (err: any) {
      setEditStatus(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const displayName = user?.full_name || (user?.email ? user.email.split("@")[0] : "Santhosh Raj");
  const displayEmail = user?.email || preferences?.alert_email || "santhoshraj@gmail.com";
  const displayRole = user?.target_role || preferences?.target_role || "Software Developer";
  const displayLocation = preferences?.locations || "Chennai";
  const displayPhone = user?.phone || preferences?.phone || "+91 98765 43210";
  const displayEducation = preferences?.education || user?.education || "BCA, SRM College, Meenambakkam, 2021-2024 • CGPA 8.3";

  const allSkills = (preferences?.skills || user?.skills)
    ? (preferences?.skills || user?.skills || "").split(",").map((s) => s.trim()).filter(Boolean)
    : ["Java", "SQL", "React", "Spring Boot", "Django", "Flask", "Git", "Postman", "Tailwind CSS"];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2">
        <UserIcon className="w-5 h-5 text-purple-400" />
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
          My Profile
        </h1>
      </div>

      {/* Top Hero Card (Matching Screen 9) */}
      <div className="rounded-3xl bg-[#0e0c22] border border-[#1e193e] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.6)] relative overflow-hidden">
        {/* Ambient violet glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            {/* User Avatar Circle */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-purple-900/50">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-tight font-['Outfit']">
                  {displayName}
                </h2>
                <button
                  onClick={openEditModal}
                  className="p-1 rounded-lg text-[#737091] hover:text-white hover:bg-[#1a143b] transition-all cursor-pointer"
                  title="Edit Profile"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-purple-300 font-medium mt-0.5">{displayEmail}</p>
              <p className="text-xs text-[#8a88a6] mt-0.5">{displayRole}</p>
            </div>
          </div>

          <button
            onClick={openEditModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#161233] hover:bg-[#201a47] border border-[#2e2363] text-purple-300 hover:text-white text-xs font-bold transition-all self-start sm:self-auto cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
        </div>

        {/* Profile Completion Bar */}
        <div className="mt-6 pt-5 border-t border-[#1a1537] relative z-10">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#8a88a6] font-medium">Profile Completion</span>
            <span className="text-white font-bold text-xs">85%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#181335] overflow-hidden p-0.5 border border-[#231a4c]">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-500 shadow-[0_0_15px_rgba(168,85,247,0.85)]"
              style={{ width: "85%" }}
            />
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-3 border-b border-[#1c173a] pb-1">
        <button
          onClick={() => setActiveTab("personal")}
          className={`pb-2.5 px-3 text-xs font-bold transition-all relative cursor-pointer ${
            activeTab === "personal"
              ? "text-white"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <span>Personal Info</span>
          {activeTab === "personal" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("preferences")}
          className={`pb-2.5 px-3 text-xs font-bold transition-all relative cursor-pointer ${
            activeTab === "preferences"
              ? "text-white"
              : "text-[#8a88a6] hover:text-white"
          }`}
        >
          <span>Preferences</span>
          {activeTab === "preferences" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
          )}
        </button>
      </div>

      {/* 2-Column Content (Matching Screen 9) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Personal Information Details */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#1c173a]">
            <h3 className="text-sm font-bold text-white">Personal Info</h3>
            <button
              onClick={openEditModal}
              className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold cursor-pointer"
            >
              Edit Info
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-[#161233]">
              <span className="text-[#8a88a6] flex items-center gap-2">
                <UserIcon className="w-3.5 h-3.5 text-purple-400" />
                <span>Full Name</span>
              </span>
              <span className="text-white font-semibold">{displayName}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-[#161233]">
              <span className="text-[#8a88a6] flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                <span>Email</span>
              </span>
              <span className="text-purple-300 font-semibold">{displayEmail}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-[#161233]">
              <span className="text-[#8a88a6] flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-purple-400" />
                <span>Phone</span>
              </span>
              <span className="text-white font-semibold">{displayPhone}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-[#161233]">
              <span className="text-[#8a88a6] flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-purple-400" />
                <span>Location</span>
              </span>
              <span className="text-white font-semibold">{displayLocation}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-[#161233]">
              <span className="text-[#8a88a6] flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                <span>Experience</span>
              </span>
              <span className="text-white font-semibold">{preferences?.experience || "0-2 years"}</span>
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="text-[#8a88a6] flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                <span>Resume</span>
              </span>
              <span className="text-emerald-400 font-semibold cursor-pointer hover:underline">
                {displayName.replace(/\s+/g, "_")}_Resume.pdf
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Skills & Education */}
        <div className="lg:col-span-6 space-y-6">
          {/* Skills Section */}
          <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#1c173a]">
              <h3 className="text-sm font-bold text-white">Skills</h3>
              <button
                onClick={openEditModal}
                className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold cursor-pointer"
              >
                Add / Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-3">
              {allSkills.map((skill, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#161233] text-[#c4b5fd] border border-[#281f54] shadow-xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Education Section */}
          <div className="rounded-2xl bg-[#0e0c22] border border-[#1e193e] p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#1c173a]">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Education</h3>
              </div>
              <button
                onClick={openEditModal}
                className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold cursor-pointer"
              >
                Edit
              </button>
            </div>

            <div className="pt-3 space-y-1">
              <p className="text-xs text-white leading-relaxed">
                {displayEducation}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080713]/85 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl bg-[#0d0b1e] border border-[#261d52] p-6 sm:p-7 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-[#1e1740]">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-400" />
                <h3 className="text-base font-bold text-white font-['Outfit']">Edit Profile</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7c7899] hover:text-white hover:bg-[#1a143b] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editStatus && (
              <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{editStatus}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-[#8a88a6] font-medium">Full Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#8a88a6] font-medium">Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#8a88a6] font-medium">Target Role</label>
                  <input
                    type="text"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    placeholder="e.g. Software Developer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8a88a6] font-medium">Location</label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Chennai, Remote"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8a88a6] font-medium">Skills (Comma-separated)</label>
                <input
                  type="text"
                  value={formSkills}
                  onChange={(e) => setFormSkills(e.target.value)}
                  placeholder="Java, Python, React, SQL"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#8a88a6] font-medium">Education</label>
                <input
                  type="text"
                  value={formEducation}
                  onChange={(e) => setFormEducation(e.target.value)}
                  placeholder="BCA, SRM College, 2021-2024 • CGPA 8.3"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white placeholder-[#545070] outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1e1740]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#14102e] text-[#8a88a6] hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/40 cursor-pointer disabled:opacity-60 transition-all"
                >
                  {isSaving ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
