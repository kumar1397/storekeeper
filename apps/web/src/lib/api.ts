import type { ApiError, Incident, IncidentAnalysis } from "@/lib/types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {})
      },
      cache: "no-store"
    });
  } catch {
    throw new Error(`Cannot reach StoreKeeper API at ${API_URL}. Check that the NestJS server is running.`);
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as ApiError;
      detail = Array.isArray(body.message) ? body.message.join(", ") : body.message || detail;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(detail);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  getIncidents: (filters?: { status?: string; severity?: string; type?: string }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.severity) params.set("severity", filters.severity);
    if (filters?.type) params.set("type", filters.type);
    const query = params.toString();
    return request<Incident[]>(`/incidents${query ? `?${query}` : ""}`);
  },
  getIncident: (id: string) => request<Incident>(`/incidents/${id}`),
  resolveIncident: (id: string) =>
    request<Incident>(`/incidents/${id}/resolve`, { method: "PATCH" }),
  retryIncident: (id: string) =>
    request<{ message: string; order: unknown; incident: Incident }>(`/incidents/${id}/retry`, { method: "POST" }),
  analyzeIncident: (id: string) => request<IncidentAnalysis>(`/incidents/${id}/analyze`),
  aiRecover: (id: string) =>
    request<{
      analysis: IncidentAnalysis;
      recovery: { executed: boolean; message?: string; result?: { message: string } };
    }>(`/incidents/${id}/ai-recover`, { method: "POST" })
};

export { API_URL };