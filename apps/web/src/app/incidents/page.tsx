"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Filter, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import type { Incident } from "@/lib/types";
import { IncidentTable } from "@/components/incident-table";

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("ALL");
  const [severity, setSeverity] = useState("ALL");
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { setIncidents(await api.getIncidents()); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load incidents"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => incidents.filter((item) => {
    const statusMatch = status === "ALL" || item.status === status;
    const severityMatch = severity === "ALL" || item.severity.toUpperCase() === severity;
    const term = search.toLowerCase();
    const searchMatch = !term || [item.title, item.type, item.description, item.order?.externalOrderId].some((v) => (v || "").toLowerCase().includes(term));
    return statusMatch && severityMatch && searchMatch;
  }), [incidents, status, severity, search]);

  function exportCsv() {
    const rows = [["ID","Title","Type","Severity","Status","Order","Created"], ...filtered.map((i) => [i.id,i.title,i.type,i.severity,i.status,i.order?.externalOrderId || "",i.createdAt])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"','""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "storekeeper-incidents.csv"; anchor.click(); URL.revokeObjectURL(url);
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">OPERATIONS</div><h1>Incidents</h1><p>Investigate and recover commerce issues across your store.</p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => void load()} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} /> Refresh</button><button className="button button-primary" onClick={exportCsv}><Download size={16} /> Export CSV</button></div></div>
    <div className="list-summary"><div><strong>{filtered.length}</strong><span> incidents shown</span><span className="summary-divider">·</span><span>{incidents.filter((i) => i.status === "OPEN").length} open</span></div><span className="live-label"><span className="pulse-dot" /> Connected to API</span></div>
    <div className="panel list-panel">
      <div className="filter-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search incidents or order ID..." /></div><div className="filter-controls"><label><SlidersHorizontal size={15} /><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="ALL">All statuses</option><option value="OPEN">Open</option><option value="RESOLVED">Resolved</option></select></label><label><Filter size={15} /><select value={severity} onChange={(e) => setSeverity(e.target.value)}><option value="ALL">All severity</option><option value="CRITICAL">Critical</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select></label></div></div>
      {error && <div className="inline-error">{error}</div>}
      {loading ? <div className="loading-list p-5">{[1,2,3,4].map((n) => <div className="skeleton-row" key={n}><span /><span /><span /></div>)}</div> : <IncidentTable incidents={filtered} />}
    </div>
  </>;
}