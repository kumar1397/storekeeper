"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, ArrowUpRight, CheckCircle2, CircleAlert, Clock3, RefreshCw, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import type { Incident } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { IncidentTable } from "@/components/incident-table";
import { useToast } from "@/components/providers";

export default function DashboardPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useToast();

  async function load() {
    setLoading(true);
    setError("");
    try {
      setIncidents(await api.getIncidents());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const stats = useMemo(() => {
    const open = incidents.filter((i) => i.status === "OPEN").length;
    const resolved = incidents.filter((i) => i.status === "RESOLVED").length;
    const high = incidents.filter((i) => ["HIGH", "CRITICAL"].includes(i.severity.toUpperCase()) && i.status === "OPEN").length;
    const orders = new Set(incidents.map((i) => i.order?.id).filter(Boolean)).size;
    return { open, resolved, high, orders };
  }, [incidents]);

  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">MONITORING CENTER</div><h1>Good morning, team <span className="wave">✦</span></h1><p>Here's what's happening across your commerce operations.</p></div>
        <button className="button button-secondary" onClick={() => { void load(); notify("Dashboard refreshed"); }} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} /> Refresh data</button>
      </div>

      {error && <div className="alert alert-error"><CircleAlert size={18} /><div><strong>Could not load live data</strong><p>{error}</p><small>Check that the NestJS API is running and NEXT_PUBLIC_API_URL is correct.</small></div><button onClick={() => void load()}>Retry</button></div>}

      <div className="welcome-banner">
        <div className="welcome-content"><div className="welcome-tag"><Sparkles size={14} /> AI-POWERED RELIABILITY</div><h2>Stay ahead of commerce disruptions.</h2><p>StoreKeeper watches your order lifecycle, surfaces incidents and helps your team recover faster.</p><Link href="/incidents" className="banner-link">Explore incidents <ArrowRight size={16} /></Link></div>
        <div className="banner-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="banner-shield"><ShieldCheck size={45} /></div><span className="art-chip chip-one"><CheckCircle2 size={14} /> Protected</span><span className="art-chip chip-two"><Activity size={14} /> Monitoring</span></div>
      </div>

      <div className="section-heading"><div><h2>Operations overview</h2><p>Live counts based on incidents returned by your API.</p></div><span className="updated-label"><span className="pulse-dot" /> {loading ? "Updating" : "Latest API data"}</span></div>
      <div className="stats-grid">
        <StatCard label="Open incidents" value={loading ? "—" : stats.open} note="Require attention" icon={<CircleAlert size={19} />} tone="red" />
        <StatCard label="Resolved incidents" value={loading ? "—" : stats.resolved} note="Successfully closed" icon={<CheckCircle2 size={19} />} tone="green" />
        <StatCard label="High priority open" value={loading ? "—" : stats.high} note="High or critical severity" icon={<TrendingUp size={19} />} tone="amber" />
        <StatCard label="Affected orders" value={loading ? "—" : stats.orders} note="Unique linked orders" icon={<Activity size={19} />} tone="blue" />
      </div>

      <div className="content-grid">
        <section className="panel incidents-panel"><div className="panel-heading"><div><h2>Recent incidents</h2><p>Your latest detected commerce issues</p></div><Link href="/incidents" className="text-link">View all <ArrowUpRight size={15} /></Link></div>{loading ? <LoadingRows /> : <IncidentTable incidents={[...incidents].sort((a,b) => +new Date(b.createdAt) - +new Date(a.createdAt))} compact />}</section>
        <aside className="right-column">
          <section className="panel health-panel"><div className="panel-heading"><div><h2>Reliability snapshot</h2><p>Based on current incident records</p></div><span className="health-icon"><ShieldCheck size={18} /></span></div><div className="health-score"><strong>{incidents.length ? Math.round((stats.resolved / incidents.length) * 100) : 100}%</strong><span>resolved incidents</span></div><div className="health-track"><span style={{ width: `${incidents.length ? (stats.resolved / incidents.length) * 100 : 100}%` }} /></div><div className="health-foot"><span><CheckCircle2 size={14} /> {stats.resolved} resolved</span><span><Clock3 size={14} /> {stats.open} open</span></div></section>
          <section className="panel quick-panel"><div className="quick-icon"><Sparkles size={18} /></div><h3>AI incident analysis</h3><p>Get a structured explanation and a recommended recovery action for an incident.</p><Link href="/incidents" className="button button-primary button-full">Review incidents <ArrowRight size={16} /></Link></section>
        </aside>
      </div>
      <div className="last-updated">Dashboard data loaded from your StoreKeeper API · {formatDate(new Date().toISOString())}</div>
    </>
  );
}

function StatCard({ label, value, note, icon, tone }: { label: string; value: string | number; note: string; icon: React.ReactNode; tone: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon stat-${tone}`}>{icon}</span></div><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></div>;
}

function LoadingRows() {
  return <div className="loading-list">{[1,2,3].map((n) => <div className="skeleton-row" key={n}><span /><span /><span /></div>)}</div>;
}