export interface Job {
  id: number;
  company: string;
  role: string;
  location: string;
  experience: string;
  salary: string;
  skills: string;
  match_score: number;
  hr_email: string | null;
  apply_link: string;
  posted_date: string;
  source: string;
  company_type: "MNC" | "Product" | "Startup" | string;
  applied: boolean;
  is_saved: boolean;
}

export interface JobStats {
  total_jobs: number;
  matched_jobs: number;
  applied_jobs: number;
  saved_jobs: number;
  fresh_today: number;
  high_match_jobs: number;
  user_role?: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  phone?: string | null;
  target_role?: string;
  locations?: string;
  skills?: string;
  education?: string;
  is_active: boolean;
  created_at: string;
}

export interface UserPreference {
  id: number;
  user_id: number;
  target_role: string;
  locations: string;
  experience: string;
  skills?: string;
  education?: string;
  phone?: string;
  auto_apply: boolean;
  email_alerts: boolean;
  alert_email: string;
  cover_letter?: string;
}

export interface JobListResponse {
  total: number;
  page: number;
  size: number;
  pages: number;
  items: Job[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:2003/api/v1";

export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("jobauto_token");
};

export const setAuthToken = (token: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("jobauto_token", token);
  }
};

export const clearAuthToken = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("jobauto_token");
  }
};

const getHeaders = (): HeadersInit => {
  const token = getAuthToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

export async function fetchJobStats(userOnly: boolean = true): Promise<JobStats> {
  try {
    const query = new URLSearchParams();
    if (!userOnly) {
      query.append("user_only", "false");
    }
    const url = query.toString() ? `${API_BASE_URL}/jobs/stats?${query.toString()}` : `${API_BASE_URL}/jobs/stats`;
    const res = await fetch(url, { headers: getHeaders() });
    if (!res.ok) throw new Error("Stats request failed");
    return await res.json();
  } catch {
    return {
      total_jobs: 0,
      matched_jobs: 0,
      applied_jobs: 0,
      saved_jobs: 0,
      fresh_today: 0,
      high_match_jobs: 0,
      user_role: "",
    };
  }
}

export async function fetchJobs(params: {
  q?: string;
  location?: string;
  company_type?: string;
  min_score?: number;
  saved_only?: boolean;
  applied_only?: boolean;
  user_only?: boolean;
  page?: number;
  size?: number;
}): Promise<JobListResponse> {
  try {
    const query = new URLSearchParams();
    if (params.q) query.append("q", params.q);
    if (params.location) query.append("location", params.location);
    if (params.company_type) query.append("company_type", params.company_type);
    if (params.min_score) query.append("min_score", params.min_score.toString());
    if (params.saved_only) query.append("saved_only", "true");
    if (params.applied_only) query.append("applied_only", "true");
    if (params.user_only === false) {
      query.append("user_only", "false");
    } else {
      query.append("user_only", "true");
    }
    query.append("page", (params.page || 1).toString());
    query.append("size", (params.size || 20).toString());

    const res = await fetch(`${API_BASE_URL}/jobs?${query.toString()}`, { headers: getHeaders() });
    if (!res.ok) throw new Error("Jobs list request failed");
    return await res.json();
  } catch {
    return {
      total: 0,
      page: 1,
      size: params.size || 20,
      pages: 1,
      items: [],
    };
  }
}


export async function toggleSaveJob(jobId: number): Promise<{ is_saved: boolean }> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }
  const res = await fetch(`${API_BASE_URL}/jobs/${jobId}/save`, {
    method: "POST",
    headers: getHeaders(),
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error("AUTH_REQUIRED");
    throw new Error("Toggle save failed");
  }
  return await res.json();
}

export async function markApplyJob(jobId: number, unapply: boolean = false): Promise<boolean> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }
  const url = unapply ? `${API_BASE_URL}/jobs/${jobId}/apply?unapply=true` : `${API_BASE_URL}/jobs/${jobId}/apply`;
  const res = await fetch(url, {
    method: "POST",
    headers: getHeaders(),
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error("AUTH_REQUIRED");
    throw new Error("Apply status update failed");
  }
  return true;
}

export interface EmailApplyResult {
  success: boolean;
  message: string;
  recipient: string;
  job_id: number;
  sent_to_self: boolean;
}

export async function sendJobEmailApplication(
  jobId: number,
  options: {
    recipient_email?: string;
    recipient_override?: string;
    candidate_name?: string;
    send_to_self?: boolean;
    custom_cover_letter?: string;
  }
): Promise<EmailApplyResult> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }
  const res = await fetch(`${API_BASE_URL}/jobs/${jobId}/apply-email`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(options),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to deliver application email");
  }
  return await res.json();
}

export async function fetchPreferences(): Promise<UserPreference | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/preferences`, { headers: getHeaders() });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function updatePreferences(data: Partial<UserPreference>): Promise<UserPreference> {
  const token = getAuthToken();
  if (!token) throw new Error("AUTH_REQUIRED");
  const res = await fetch(`${API_BASE_URL}/preferences`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error("AUTH_REQUIRED");
    throw new Error("Failed to update preferences");
  }
  return await res.json();
}

export const savePreferences = updatePreferences;

export async function fetchUserPipelineJobs(): Promise<{
  savedJobs: Job[];
  appliedJobs: Job[];
  eliteMatches: Job[];
  strongMatches: Job[];
}> {
  try {
    const [savedRes, appliedRes, eliteRes, strongRes] = await Promise.all([
      fetchJobs({ saved_only: true, size: 50, user_only: false }),
      fetchJobs({ applied_only: true, size: 50, user_only: false }),
      fetchJobs({ min_score: 90, size: 20, user_only: true }),
      fetchJobs({ min_score: 85, size: 20, user_only: true }),
    ]);
    return {
      savedJobs: savedRes.items,
      appliedJobs: appliedRes.items,
      eliteMatches: eliteRes.items.filter((j) => !j.applied && !j.is_saved),
      strongMatches: strongRes.items.filter((j) => !j.applied && !j.is_saved && (j.match_score || 0) < 90),
    };
  } catch {
    return {
      savedJobs: [],
      appliedJobs: [],
      eliteMatches: [],
      strongMatches: [],
    };
  }
}


export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Authentication failed");
  }
  const data = await res.json();
  setAuthToken(data.access_token);
  return { token: data.access_token, user: data.user };
}

export async function register(
  email: string,
  password: string,
  fullName?: string,
  targetRole?: string,
  locations?: string
): Promise<{ token: string; user: User }> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      full_name: fullName,
      target_role: targetRole || "Flutter Developer",
      locations: locations || "Chennai"
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Registration failed");
  }
  const data = await res.json();
  setAuthToken(data.access_token);
  return { token: data.access_token, user: data.user };
}

export async function getMe(): Promise<User | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, { headers: getHeaders() });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export interface ScrapeTriggerOptions {
  role?: string;
  location?: string;
  experience?: string;
  email?: string;
  send_email?: boolean;
}

export interface ScrapeTriggerResult {
  message: string;
  status: string;
  target_role?: string;
  email_triggered?: boolean;
  recipient_email?: string;
}

export async function triggerScraper(options?: ScrapeTriggerOptions): Promise<ScrapeTriggerResult> {
  const res = await fetch(`${API_BASE_URL}/scraper/trigger`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(options || {}),
  });
  if (!res.ok) throw new Error("Trigger scraper failed");
  return await res.json();
}

export async function sendEmailReport(email: string, role?: string): Promise<{ success: boolean; message: string; recipient_email: string }> {
  const res = await fetch(`${API_BASE_URL}/scraper/send-email-report`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ email, role }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to deliver email report");
  }
  return await res.json();
}

export interface ScraperStatusResponse {
  status: string;
  active_role: string;
  search_queries: string[];
  total_jobs_in_db: number;
  server_time: string;
}

export async function fetchScraperStatus(): Promise<ScraperStatusResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/scraper/status`, { headers: getHeaders() });
    if (!res.ok) throw new Error("Scraper status failed");
    return await res.json();
  } catch {
    return {
      status: "IDLE",
      active_role: "",
      search_queries: [],
      total_jobs_in_db: 0,
      server_time: new Date().toISOString(),
    };
  }
}

export interface JobApplication {
  id: number;
  job_id: number;
  company: string;
  role: string;
  location: string;
  experience?: string;
  salary?: string;
  skills?: string;
  match_score: number;
  hr_email?: string | null;
  apply_link?: string;
  posted_date?: string;
  company_type?: string;
  status: string;
  applied_at: string;
}

export async function fetchUserApplications(statusFilter?: string): Promise<JobApplication[]> {
  const query = new URLSearchParams();
  if (statusFilter) query.append("status_filter", statusFilter);
  const url = query.toString() ? `${API_BASE_URL}/jobs/applications?${query.toString()}` : `${API_BASE_URL}/jobs/applications`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) throw new Error("Failed to fetch applications");
  return await res.json();
}

export async function updateApplicationStatus(jobId: number, status: string): Promise<{ message: string; job_id: number; status: string }> {
  const res = await fetch(`${API_BASE_URL}/jobs/applications/${jobId}/status`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to update application status");
  return await res.json();
}

export async function updateUserProfile(payload: {
  full_name?: string;
  phone?: string;
  target_role?: string;
  locations?: string;
  skills?: string;
  education?: string;
}): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/auth/profile`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update profile");
  }
  return await res.json();
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to change password");
  }
  return await res.json();
}

