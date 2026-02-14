const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

type FetchOptions = {
  method?: string;
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
};

async function apiFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { method = "GET", body, token, headers = {} } = options;

  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const res = await fetch(`${API_URL}${endpoint}`, config);

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `API Error: ${res.status}`);
  }

  return res.json();
}

// ----- Chat -----
export async function sendMessage(payload: {
  messages: { role: string; content: string }[];
  provider?: string;
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
  privacy_mode?: string;
}) {
  return apiFetch("/chat/send", { method: "POST", body: payload });
}

export async function streamMessage(payload: {
  messages: { role: string; content: string }[];
  provider?: string;
  model?: string;
  temperature?: number;
  privacy_mode?: string;
}) {
  const res = await fetch(`${API_URL}/chat/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, stream: true }),
  });
  return res.body;
}

export async function listModels() {
  return apiFetch<{ providers: unknown[] }>("/chat/models");
}

// ----- GitHub -----
export async function githubLogin() {
  return apiFetch<{ url: string }>("/github/login");
}

export async function githubCallback(code: string) {
  return apiFetch<{ access_token: string; user: unknown }>(
    `/github/callback?code=${code}`
  );
}

export async function listRepos(token: string, page = 1) {
  return apiFetch<{ repos: unknown[] }>(
    `/github/repos?token=${token}&page=${page}`
  );
}

// ----- Project -----
export async function listTemplates() {
  return apiFetch<{ templates: Record<string, unknown> }>("/project/templates");
}

export async function createProject(payload: {
  name: string;
  project_type: string;
  description?: string;
  provider?: string;
}) {
  return apiFetch("/project/create", { method: "POST", body: payload });
}

// ----- Providers -----
export async function listProviders() {
  return apiFetch<{ providers: unknown[] }>("/providers/");
}

// ----- Settings -----
export async function getPrivacyMode() {
  return apiFetch("/settings/privacy");
}

export async function updatePrivacyMode(mode: string) {
  return apiFetch("/settings/privacy", {
    method: "PUT",
    body: { mode },
  });
}

export async function getAppInfo() {
  return apiFetch("/settings/info");
}

// ----- Health -----
export async function healthCheck() {
  return apiFetch("/health");
}

export { apiFetch };
