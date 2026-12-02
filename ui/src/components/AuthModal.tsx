"use client";

import React, { useState } from "react";
import { 
  X, 
  Lock, 
  Mail, 
  User as UserIcon, 
  Phone, 
  Zap, 
  Sparkles, 
  Briefcase, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { login, register, User } from "@/lib/api";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("+91 98765 43210");
  const [targetRole, setTargetRole] = useState("Software Developer");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isRegister) {
        const res = await register(email, password, fullName, targetRole);
        onAuthSuccess(res.user);
      } else {
        const res = await login(email, password);
        onAuthSuccess(res.user);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-4xl bg-[#090717] border border-[#231a4c] rounded-3xl shadow-2xl overflow-hidden my-auto grid grid-cols-1 md:grid-cols-12 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl text-[#757294] hover:text-white hover:bg-[#1a143b] transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Hero Panel (Matching Screen 1 & 2) */}
        <div className="hidden md:flex md:col-span-6 bg-gradient-to-br from-[#120a2e] via-[#0f0924] to-[#070514] p-8 flex-col justify-between border-r border-[#1e173d] relative overflow-hidden">
          {/* Ambient Purple Glow */}
          <div className="absolute -top-12 -left-12 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand */}
          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 p-0.5 shadow-md shadow-purple-600/30 flex items-center justify-center">
                <div className="w-full h-full bg-[#0a071a] rounded-[10px] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-purple-400 fill-purple-400" />
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xl font-black text-white font-['Outfit']">
                  Next<span className="text-[#a855f7]">Hire</span>
                </span>
                <Sparkles className="w-3.5 h-3.5 text-purple-400 fill-purple-400/20" />
              </div>
            </div>

            {/* Headline */}
            <div className="mt-12 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight font-['Outfit']">
                Your Next Opportunity <br />
                Is Just a Refresh Away.
              </h2>
              <p className="text-xs text-[#9d9abf] leading-relaxed max-w-sm">
                Discover amazing jobs, build your career, and reach your goals — all in one place.
              </p>
            </div>
          </div>

          {/* Stepping Stairs Vector Graphic for Register Mode */}
          {isRegister ? (
            <div className="my-6 relative z-10 py-4">
              <svg viewBox="0 0 240 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-28">
                {/* Stairs */}
                <path d="M20 110 L60 110 L60 90 L100 90 L100 70 L140 70 L140 50 L180 50 L180 30 L220 30" stroke="#7c3aed" strokeWidth="3" fill="none" />
                <path d="M20 110 L60 110 L60 90 L100 90 L100 70 L140 70 L140 50 L180 50 L180 30 L220 30 L220 110 Z" fill="#1b1242" opacity="0.6" />
                {/* Glowing Flag at Top */}
                <line x1="220" y1="10" x2="220" y2="30" stroke="#a855f7" strokeWidth="2.5" />
                <polygon points="220,10 238,16 220,22" fill="#c084fc" />
                {/* Person Climbing */}
                <circle cx="95" cy="56" r="6" fill="#ffd1b3" />
                <path d="M90 64 L100 64 L104 78 L92 78 Z" fill="#6d3be4" />
                <line x1="93" y1="78" x2="90" y2="90" stroke="#ffd1b3" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="101" y1="78" x2="105" y2="88" stroke="#ffd1b3" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <p className="text-xs font-bold text-white mt-1">Big Dreams</p>
              <p className="text-[11px] text-[#8a88a6]">Better Opportunities</p>
            </div>
          ) : (
            /* Bottom 3 Bullet Points for Login Mode */
            <div className="grid grid-cols-3 gap-2 pt-8 border-t border-[#1e173d] relative z-10">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#c4b5fd]">
                <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                <span>Better Jobs</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#c4b5fd]">
                <Zap className="w-3.5 h-3.5 text-purple-400" />
                <span>Faster Apply</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#c4b5fd]">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Brighter Future</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Form Card (Matching Screen 1 & 2) */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-center bg-[#090717]">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
              {isRegister ? "Create Your Account" : "Welcome Back"}
            </h3>
            <p className="text-xs text-[#8a88a6] mt-1">
              {isRegister
                ? "Join thousands of job seekers and start your journey today."
                : "Sign in to continue to NextHire"}
            </p>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            {isRegister && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737091]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737091]" />
                    <input
                      type="text"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1">
                {isRegister ? "Email Address" : "Email or Mobile Number"}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737091]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#8a88a6] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737091]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#14102e] border border-[#231a4c] focus:border-purple-500 text-xs text-white outline-none"
                  placeholder={isRegister ? "Create a strong password" : "Enter password"}
                  required
                />
              </div>
            </div>

            {!isRegister && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-[#8a88a6] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 accent-purple-600 rounded"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="text-purple-400 hover:text-purple-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.7)] transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? "Processing..." : isRegister ? "Create Account" : "Sign In"}
            </button>
          </form>

          {/* Social Logins */}
          {!isRegister && (
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#1e173d]" />
                <span className="text-[10px] font-bold text-[#737091] uppercase">OR</span>
                <div className="flex-1 h-px bg-[#1e173d]" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail("santhu@developer.com");
                    setPassword("password123");
                  }}
                  className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#14102e] hover:bg-[#1a143b] border border-[#231a4c] text-xs font-semibold text-white transition-all cursor-pointer"
                >
                  <span className="font-bold text-sm text-purple-400">G</span>
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmail("santhu@developer.com");
                    setPassword("password123");
                  }}
                  className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#14102e] hover:bg-[#1a143b] border border-[#231a4c] text-xs font-semibold text-white transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-purple-300 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span>GitHub</span>
                </button>
              </div>
            </div>
          )}

          {/* Switch Mode */}
          <div className="mt-6 text-center text-xs text-[#8a88a6]">
            {isRegister ? (
              <p>
                Already have an account?{" "}
                <button
                  onClick={() => {
                    setIsRegister(false);
                    setError(null);
                  }}
                  className="text-purple-400 font-bold hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </p>
            ) : (
              <p>
                Don&apos;t have an account?{" "}
                <button
                  onClick={() => {
                    setIsRegister(true);
                    setError(null);
                  }}
                  className="text-purple-400 font-bold hover:underline cursor-pointer"
                >
                  Sign up
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
