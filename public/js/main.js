// api.js — all HTTP calls to the backend
const BASE = "http://localhost:5000/api";

export const getToken  = ()  => localStorage.getItem("jp_token");
export const setToken  = (t) => localStorage.setItem("jp_token", t);
export const clearToken = () => localStorage.removeItem("jp_token");

const h = (auth = false) => {
  const headers = { "Content-Type": "application/json" };
  if (auth) headers["Authorization"] = `Bearer ${getToken()}`;
  return headers;
};

const handle = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};

// ── Auth ──────────────────────────────────────────────────────────────────────
export const apiRegister = (body) =>
  fetch(`${BASE}/auth/register`, { method:"POST", headers:h(), body:JSON.stringify(body) }).then(handle);

export const apiLogin = (body) =>
  fetch(`${BASE}/auth/login`, { method:"POST", headers:h(), body:JSON.stringify(body) }).then(handle);

// ── Profile ───────────────────────────────────────────────────────────────────
export const apiMe            = ()     => fetch(`${BASE}/me`,          { headers:h(true) }).then(handle);
export const apiUpdateProfile = (body) => fetch(`${BASE}/me`, { method:"PUT", headers:h(true), body:JSON.stringify(body) }).then(handle);

// ── Jobs ──────────────────────────────────────────────────────────────────────
export const apiGetJobs  = (params={}) => { const qs = new URLSearchParams(params).toString(); return fetch(`${BASE}/jobs${qs?"?"+qs:""}`).then(handle); };
export const apiGetJob   = (id)        => fetch(`${BASE}/jobs/${id}`).then(handle);
export const apiMyJobs   = ()          => fetch(`${BASE}/my-jobs`, { headers:h(true) }).then(handle);
export const apiPostJob  = (body)      => fetch(`${BASE}/jobs`, { method:"POST", headers:h(true), body:JSON.stringify(body) }).then(handle);
export const apiUpdateJob = (id, body) => fetch(`${BASE}/jobs/${id}`, { method:"PUT",    headers:h(true), body:JSON.stringify(body) }).then(handle);
export const apiDeleteJob = (id)       => fetch(`${BASE}/jobs/${id}`, { method:"DELETE", headers:h(true) }).then(handle);

// ── Applications ──────────────────────────────────────────────────────────────
export const apiApply          = (body)      => fetch(`${BASE}/applications`, { method:"POST", headers:h(true), body:JSON.stringify(body) }).then(handle);
export const apiMyApplications = ()          => fetch(`${BASE}/my-applications`, { headers:h(true) }).then(handle);
export const apiJobApplicants  = (jobId)     => fetch(`${BASE}/jobs/${jobId}/applicants`, { headers:h(true) }).then(handle);
export const apiUpdateAppStatus = (id, status) => fetch(`${BASE}/applications/${id}/status`, { method:"PUT", headers:h(true), body:JSON.stringify({ status }) }).then(handle);
