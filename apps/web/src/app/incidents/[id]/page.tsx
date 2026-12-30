"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Bot, CheckCircle2, CircleAlert, Clock3, Play, RefreshCw, ShieldCheck, Sparkles, WandSparkles } from "lucide-react";
import { api } from "@/lib/api";
import type { Incident, IncidentAnalysis } from "@/lib/types";
import { formatDate, formatMoney, shortId } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { useToast } from "@/components/providers";

export default function IncidentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [incident, setIncident] = useState<Incident | null>(null);
  const [analysis, setAnalysis] = useState<IncidentAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<"" | "analyze" | "recover" | "retry" | "resolve">("");
  const [error, setError] = useState("");
  const { notify } = useToast();

  async function load() {
    setLoading(true); setError("");
    try { setIncident(await api.getIncident(id)); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load incident"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [id]);

  async function run(action: "analyze" | "recover" | "retry" | "resolve") {
    setBusy(action); setError("");
    try {
      if (action === "analyze") {
        setAnalysis(await api.analyzeIncident(id));
        notify("AI analysis completed");
      } else if (action === "recover") {
        const result = await api.aiRecover(id);
        setAnalysis(result.analysis);
        notify(result.recovery.executed ? "AI-assisted recovery completed" : result.recovery.message || "AI recommended manual investigation", result.recovery.executed ? "success" : "error");
      } else if (action === "retry") {
        await api.retryIncident(id);
        notify("Recovery completed successfully");
      } else {
        await api.resolveIncident(id);
        notify("Incident resolved");
      }
      if (action !== "analyze") await load();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Action failed";
      setError(message); notify(message, "error");
    } finally { setBusy(""); }
  }

  if (loading) return <div className="page-loading"><div className="spinner" />Loading incident...</div>;
  if (!incident) return <div className="panel error-panel"><CircleAlert size={22} /><h2>Incident unavailable</h2><p>{error || "This incident could not be found."}</p><Link href="/incidents" className="button button-secondary"><ArrowLeft size={16} /> Back to incidents</Link></div>;

  const eligible = incident.status === "OPEN" && incident.type === "ORDER_PROCESSING_FAILURE" && incident.order?.status === "CONFIRMED" && incident.order.paymentStatus === "SUCCEEDED";
  return <>
    <Link href="/incidents" className="back-link"><ArrowLeft size={16} /> All incidents</Link>
    <div className="detail-heading"><div><div className="eyebrow">INCIDENT DETAILS · {shortId(incident.id)}</div><h1>{incident.title}</h1><p>{incident.description}</p><div className="badge-row"><StatusBadge value={incident.severity} /><StatusBadge value={incident.status} /><span className="detail-type">{incident.type.replaceAll("_"," ")}</span></div></div><button className="button button-secondary" onClick={() => void load()}><RefreshCw size={16} /> Refresh</button></div>
    {error && <div className="alert alert-error"><CircleAlert size={18} /><p>{error}</p></div>}
    <div className="detail-layout">
      <div className="detail-main">
        <section className="panel detail-panel"><div className="panel-heading"><div><h2>AI incident analysis</h2><p>Gemini-powered investigation and recovery recommendation</p></div><span className="ai-icon"><Sparkles size={18} /></span></div>
          {analysis ? <div className="analysis-content"><div className="analysis-summary"><span className="analysis-label">SUMMARY</span><p>{analysis.summary}</p></div><div className="analysis-block"><span className="analysis-label">LIKELY CAUSE</span><p>{analysis.likelyCause}</p></div><div className="analysis-recommendation"><div className="recommendation-title"><WandSparkles size={17} /><strong>Recommended action</strong><StatusBadge value={analysis.recommendedAction} /></div><p>{analysis.reasoning}</p></div></div> : <div className="analysis-empty"><div className="analysis-empty-icon"><Bot size={25} /></div><strong>Understand what went wrong</strong><p>Run AI analysis to get a summary, likely cause and recommended next step.</p><button className="button button-secondary" disabled={!!busy || incident.status !== "OPEN"} onClick={() => void run("analyze")}><Sparkles size={16} /> {busy === "analyze" ? "Analyzing..." : "Analyze incident"}</button></div>}
          <div className="analysis-actions"><button className="button button-primary" disabled={!!busy || incident.status !== "OPEN"} onClick={() => void run("recover")}><WandSparkles size={16} />{busy === "recover" ? "Working..." : "AI analyze & recover"}</button><span>AI recommendations are checked by backend recovery rules.</span></div>
        </section>
        <section className="panel detail-panel"><div className="panel-heading"><div><h2>Recovery actions</h2><p>Available actions for this incident</p></div><ShieldCheck size={19} className="text-muted" /></div><div className="action-row"><div className="action-symbol"><Play size={17} /></div><div className="action-copy"><strong>Retry order processing</strong><p>Move an eligible confirmed, paid order back into processing.</p></div><button className="button button-secondary" disabled={!!busy || !eligible} onClick={() => void run("retry")}>{busy === "retry" ? "Retrying..." : "Retry order"}</button></div><div className="action-row"><div className="action-symbol action-symbol-green"><CheckCircle2 size={17} /></div><div className="action-copy"><strong>Resolve incident</strong><p>Close this incident when the underlying issue has been addressed.</p></div><button className="button button-secondary" disabled={!!busy || incident.status !== "OPEN"} onClick={() => void run("resolve")}>{busy === "resolve" ? "Resolving..." : "Resolve"}</button></div>{!eligible && incident.status === "OPEN" && <div className="safety-note"><ShieldCheck size={16} /><span>Automatic retry is unavailable. The order must be CONFIRMED and payment must be SUCCEEDED.</span></div>}</section>
      </div>
      <aside className="detail-side"><section className="panel info-panel"><h3>Incident information</h3><Info label="Incident ID" value={shortId(incident.id)} /><Info label="Created" value={formatDate(incident.createdAt)} /><Info label="Resolved" value={formatDate(incident.resolvedAt)} /><Info label="Store" value={incident.store?.name || shortId(incident.storeId)} /></section>
        <section className="panel info-panel"><h3>Linked order</h3>{incident.order ? <><div className="linked-order-id">{incident.order.externalOrderId}</div><Info label="Order amount" value={formatMoney(incident.order.amount, incident.order.currency)} /><Info label="Order status" value={<StatusBadge value={incident.order.status} />} /><Info label="Payment status" value={<StatusBadge value={incident.order.paymentStatus} />} /></> : <p className="muted-copy">No order is associated with this incident.</p>}</section>
        <section className="timeline-card"><div className="timeline-title"><Clock3 size={17} /> Activity</div><div className="timeline-line"><span className="timeline-dot" /><div><strong>Incident created</strong><small>{formatDate(incident.createdAt)}</small></div></div>{incident.resolvedAt && <div className="timeline-line"><span className="timeline-dot timeline-dot-green" /><div><strong>Incident resolved</strong><small>{formatDate(incident.resolvedAt)}</small></div></div>}</section>
      </aside>
    </div>
  </>;
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="info-row"><span>{label}</span><strong>{value}</strong></div>;
}