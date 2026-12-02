"use client";

import React, { useState } from "react";
import { 
  X, 
  User, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  Mail, 
  Send,
  Briefcase
} from "lucide-react";
import { Job, sendJobEmailApplication, markApplyJob } from "@/lib/api";

interface ApplyJobModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
  onApplySuccess: (jobId: number) => void;
  defaultName?: string;
  defaultEmail?: string;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
}

export default function ApplyJobModal({
  job,
  isOpen,
  onClose,
  onApplySuccess,
  defaultName = "Santhosh Raj",
  defaultEmail = "santhoshraj@gmail.com",
  isAuthenticated,
  onRequireAuth,
}: ApplyJobModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form states
  const [fullName, setFullName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("+91 98765 43210");
  const [location, setLocation] = useState("Chennai");

  // Step 2 & 3 states
  const [resumeName, setResumeName] = useState("Santhosh_Raj_Resume.pdf");
  const [noticePeriod, setNoticePeriod] = useState("Immediate to 15 Days");
  const [sendTestEmail, setSendTestEmail] = useState(true);
  const [customCoverLetter, setCustomCoverLetter] = useState(
    job
      ? `Dear Hiring Team at ${job.company},\n\nI am thrilled to submit my application for the ${job.role} opening. With hands-on proficiency in ${job.skills || "modern engineering architectures"}, I am ready to make an immediate impact.\n\nBest regards,\n${defaultName}`
      : ""
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen || !job) return null;

  const handleNext = () => {
    if (step < 4) setStep((s) => (s + 1) as any);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => (s - 1) as any);
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      // 1. Mark as applied in DB pipeline
      await markApplyJob(job.id);

      // 2. If recruiter email or test email requested, dispatch application
      if (job.hr_email || sendTestEmail) {
        await sendJobEmailApplication(job.id, {
          candidate_name: fullName,
          recipient_override: sendTestEmail ? email : undefined,
          custom_cover_letter: customCoverLetter,
        });
      }

      setSubmitSuccess(true);
      onApplySuccess(job.id);
      setTimeout(() => {
        setSubmitSuccess(false);
        setStep(1);
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl bg-[#0e0c22] border border-[#231a4c] rounded-3xl shadow-2xl p-6 sm:p-8 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between pb-5 border-b border-[#1f183f]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-300">
              <User className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white font-['Outfit']">
                Apply for {job.role}
              </h2>
              <p className="text-xs text-[#8a88a6] mt-0.5">
                {job.company} • {job.location} • {job.experience || "0-2 yrs"} • {job.salary || "₹3.5L - 6L PA"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#757294] hover:text-white hover:bg-[#1a143b] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multi-step progress bar (Matching Screen 6) */}
        <div className="py-6 border-b border-[#1f183f]">
          <div className="flex items-center justify-between max-w-lg mx-auto relative">
            {/* Connecting line */}
            <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#1f183f] -z-0" />
            <div 
              className="absolute top-4 left-6 h-0.5 bg-purple-500 transition-all duration-300 -z-0"
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />

            {/* Stepper items */}
            {[
              { num: 1, label: "Personal Info" },
              { num: 2, label: "Resume" },
              { num: 3, label: "Additional" },
              { num: 4, label: "Review" },
            ].map((s) => {
              const isActive = step === s.num;
              const isDone = step > s.num;
              return (
                <div key={s.num} className="flex flex-col items-center gap-1.5 z-10">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isDone
                        ? "bg-purple-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.8)]"
                        : isActive
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white ring-4 ring-purple-600/30"
                        : "bg-[#181335] text-[#737091] border border-[#2b225c]"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                  </div>
                  <span className={`text-[11px] font-medium ${isActive ? "text-white font-bold" : "text-[#737091]"}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Body */}
        <div className="py-6 min-h-[260px]">
          {/* STEP 1: Personal Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Personal Information</h3>
                <p className="text-xs text-[#8a88a6] mt-0.5">
                  Make sure your details are correct and up to date.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                    placeholder="Santhosh Raj"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                    placeholder="santhoshraj@gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1.5">
                    Current Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                    placeholder="Chennai"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Resume */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Upload Resume</h3>
                <p className="text-xs text-[#8a88a6] mt-0.5">
                  Select your formatted PDF/DOCX resume for {job.role}.
                </p>
              </div>

              <div className="border-2 border-dashed border-[#2b215e] rounded-2xl p-6 text-center hover:border-purple-500 transition-colors bg-[#130f2c]/40 cursor-pointer">
                <Upload className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-white">
                  {resumeName}
                </p>
                <p className="text-[10px] text-[#8a88a6] mt-1">
                  PDF, DOCX up to 5MB • Click to replace file
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Additional Details & Cover Letter */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Additional Information</h3>
                <p className="text-xs text-[#8a88a6] mt-0.5">
                  Customize your cover note and delivery options.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1.5">
                  Notice Period / Availability
                </label>
                <input
                  type="text"
                  value={noticePeriod}
                  onChange={(e) => setNoticePeriod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1.5">
                  Custom Cover Note
                </label>
                <textarea
                  rows={4}
                  value={customCoverLetter}
                  onChange={(e) => setCustomCoverLetter(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs font-mono text-purple-100 outline-none resize-none"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendTestEmail}
                  onChange={(e) => setSendTestEmail(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 rounded"
                />
                <span className="text-xs text-slate-300">
                  Send confirmation and test copy to my email ({email})
                </span>
              </label>
            </div>
          )}

          {/* STEP 4: Review & Confirm */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Review Your Application</h3>
                <p className="text-xs text-[#8a88a6] mt-0.5">
                  Confirm your submission details before dispatching.
                </p>
              </div>

              <div className="bg-[#14102e] border border-[#231a4c] rounded-2xl p-4 space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-[#211847]">
                  <span className="text-[#8a88a6]">Target Role:</span>
                  <span className="text-white font-bold">{job.role}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#211847]">
                  <span className="text-[#8a88a6]">Company:</span>
                  <span className="text-white font-bold">{job.company}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#211847]">
                  <span className="text-[#8a88a6]">Applicant Name:</span>
                  <span className="text-white font-bold">{fullName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#211847]">
                  <span className="text-[#8a88a6]">Contact Email:</span>
                  <span className="text-purple-300 font-bold">{email}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#8a88a6]">Attached Resume:</span>
                  <span className="text-emerald-400 font-medium">{resumeName}</span>
                </div>
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-400">{errorMessage}</p>
              )}

              {submitSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center">
                  Application successfully submitted!
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-[#1f183f]">
          {step > 1 ? (
            <button
              onClick={handleBack}
              disabled={submitting}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-[#8a88a6] hover:text-white bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#8a88a6] hover:text-white bg-[#14102e] hover:bg-[#1b153d] border border-[#231a4c] transition-all cursor-pointer"
            >
              Cancel
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/40 transition-all cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting || submitSuccess}
              className="flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-900/50 hover:shadow-[0_0_25px_rgba(168,85,247,0.7)] transition-all cursor-pointer disabled:opacity-70"
            >
              {submitting ? (
                <span>Dispatching...</span>
              ) : submitSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Submitted!</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Application</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
