"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  Cpu, 
  Mail, 
  MapPin, 
  Briefcase, 
  Play, 
  CheckCircle2, 
  RefreshCw, 
  Sparkles, 
  Sliders, 
  SendHorizontal,
  ShieldCheck,
  BellRing,
  AlertCircle
} from "lucide-react";
import { triggerScraper, ScrapeTriggerOptions, ScrapeTriggerResult, UserPreference } from "@/lib/api";

interface ScrapeLaunchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: string;
  defaultEmail: string;
  onScrapeStarted: (role: string) => void;
  onScrapeSuccess: () => void;
}

export default function ScrapeLaunchModal({
  isOpen,
  onClose,
  currentRole,
  defaultEmail,
  onScrapeStarted,
  onScrapeSuccess,
}: ScrapeLaunchModalProps) {
  const [role, setRole] = useState(currentRole || "");
  const [location, setLocation] = useState("Chennai");
  const [experience, setExperience] = useState("2 Years");
  const [email, setEmail] = useState(defaultEmail || "");
  const [sendEmailConfirmed, setSendEmailConfirmed] = useState<boolean>(false);
  
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionStep, setExecutionStep] = useState<number>(0);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rolePresets = [
    "FastAPI Developer",
    "Flutter Developer",
    "React Developer",
    "Full Stack Developer",
    "Python Developer",
    "Node.js Developer",
  ];

  useEffect(() => {
    if (currentRole) setRole(currentRole);
    if (defaultEmail) setEmail(defaultEmail);
  }, [currentRole, defaultEmail]);

  if (!isOpen) return null;

  const handleLaunchScraper = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsExecuting(true);
    setErrorMessage(null);
    setResultMessage(null);
    setExecutionStep(1);
    onScrapeStarted(role);

    try {
      // Step 1: Dispatched to server
      const payload: ScrapeTriggerOptions = {
        role: role.trim(),
        location: location.trim(),
        experience: experience.trim(),
        email: email.trim(),
        send_email: sendEmailConfirmed,
      };

      const res: ScrapeTriggerResult = await triggerScraper(payload);

      // Advance through real-time feedback steps
      setTimeout(() => setExecutionStep(2), 1000); // 5 workers active
      setTimeout(() => setExecutionStep(3), 2000); // Enriching & scoring
      setTimeout(() => {
        setExecutionStep(4); // Finished
        setResultMessage(res.message);
        setIsExecuting(false);
        onScrapeSuccess();
      }, 3500);

    } catch (err: any) {
      setIsExecuting(false);
      setErrorMessage(err.message || "Failed to trigger scraper. Please ensure server is running.");
    }
  };

  const handleResetAndClose = () => {
    setIsExecuting(false);
    setExecutionStep(0);
    setResultMessage(null);
    setErrorMessage(null);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      onClick={handleResetAndClose}
    >
      <div 
        className="w-full max-w-xl bg-white rounded-2xl border border-purple-100 p-6 sm:p-8 relative shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-slate-500 hover:text-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-11 h-11 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-600/20">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 font-['Outfit']">
              Launch 5-Worker Scraper & Alert Engine
            </h3>
            <p className="text-xs text-slate-500">
              Scrapes LinkedIn, Indeed, ATS & Foundit with AI match scoring
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-600 font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Execution In-Progress View */}
        {isExecuting ? (
          <div className="py-8 space-y-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center mx-auto text-purple-600">
              <RefreshCw className="w-7 h-7 animate-spin" />
            </div>

            <div>
              <h4 className="text-base font-bold text-slate-900">
                Executing 5-Worker Parallel Pipeline
              </h4>
              <p className="text-xs text-purple-700 font-semibold mt-1">
                Targeting: {role} in {location}
              </p>
            </div>

            {/* Stepper */}
            <div className="max-w-md mx-auto space-y-2.5 text-left text-xs font-semibold">
              <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                executionStep >= 1 ? "bg-purple-50 border-purple-200 text-purple-900" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                <span className={`w-2 h-2 rounded-full ${executionStep >= 1 ? "bg-purple-600" : "bg-slate-300"}`} />
                <span>1. Dispatched 5 threads across LinkedIn, Indeed, ATS & Foundit</span>
              </div>

              <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                executionStep >= 2 ? "bg-purple-50 border-purple-200 text-purple-900" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                <span className={`w-2 h-2 rounded-full ${executionStep >= 2 ? "bg-purple-600 animate-pulse" : "bg-slate-300"}`} />
                <span>2. Extracting verified HR emails & parsing technical JDs</span>
              </div>

              <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                executionStep >= 3 ? "bg-purple-50 border-purple-200 text-purple-900" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                <span className={`w-2 h-2 rounded-full ${executionStep >= 3 ? "bg-purple-600 animate-pulse" : "bg-slate-300"}`} />
                <span>3. Calculating semantic match scores (0-100% scale) & deduplicating</span>
              </div>

              <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                executionStep >= 4 ? "bg-purple-50 border-purple-200 text-purple-900" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                <span className={`w-2 h-2 rounded-full ${executionStep >= 4 ? "bg-emerald-500" : "bg-slate-300"}`} />
                <span>
                  4. {sendEmailConfirmed ? `Sending Excel report & top matches to ${email}` : "Indexing to database (Email skipped per confirmation)"}
                </span>
              </div>
            </div>
          </div>
        ) : resultMessage ? (
          /* Success Screen */
          <div className="py-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-base font-bold text-slate-900">
                Pipeline Execution Complete!
              </h4>
              <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto leading-relaxed">
                {resultMessage}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 text-xs text-left space-y-1.5 max-w-md mx-auto">
              <div className="flex justify-between text-slate-600">
                <span>Active Target Role:</span>
                <strong className="text-purple-700">{role}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Target Location:</span>
                <strong className="text-slate-800">{location}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Email Report Notification:</span>
                <strong className={sendEmailConfirmed ? "text-emerald-700" : "text-slate-500"}>
                  {sendEmailConfirmed ? `Delivered to ${email}` : "Disabled by user"}
                </strong>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 transition-all"
              >
                View Fresh Opportunities
              </button>
            </div>
          </div>
        ) : (
          /* Configuration & Launch Form */
          <form onSubmit={handleLaunchScraper} className="space-y-4">
            {/* 1. Target Role & Presets */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Flutter Developer, FastAPI Developer"
                required
                className="w-full px-4 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {rolePresets.map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setRole(r)}
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md transition-colors ${
                      role.toLowerCase() === r.toLowerCase()
                        ? "bg-purple-600 text-white"
                        : "bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-100"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Location & Experience */}
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Location Filter
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-purple-600" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Chennai"
                    required
                    className="w-full pl-8 pr-3 py-2 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Experience Tier
                </label>
                <div className="relative">
                  <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-purple-600" />
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 2 Years"
                    required
                    className="w-full pl-8 pr-3 py-2 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* 3. Recipient Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Your Email Address (For Digest & Excel Report)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-600" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-purple-50/40 border border-purple-100 focus:border-purple-500 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* 4. Explicit Confirmation: Send Email to Self? */}
            <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                  <BellRing className="w-4 h-4 text-purple-600" />
                  Trigger Email Report Confirmation
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  sendEmailConfirmed 
                    ? "bg-purple-600 text-white" 
                    : "bg-slate-200 text-slate-600"
                }`}>
                  {sendEmailConfirmed ? "Email Enabled" : "Email Disabled"}
                </span>
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed">
                Do you want the bot to automatically generate an Excel spreadsheet and email the top matching opportunities directly to <strong>{email || "your address"}</strong> once the crawl finishes?
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSendEmailConfirmed(true)}
                  className={`p-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    sendEmailConfirmed
                      ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                      : "bg-white text-slate-600 border-purple-100 hover:bg-purple-50"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Yes, Send Email to Me</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSendEmailConfirmed(false)}
                  className={`p-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    !sendEmailConfirmed
                      ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                      : "bg-white text-slate-600 border-purple-100 hover:bg-purple-50"
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                  <span>No, Dashboard Only</span>
                </button>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-3 flex items-center justify-end gap-2 border-t border-purple-50">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Run 5-Worker Scraper Now</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
