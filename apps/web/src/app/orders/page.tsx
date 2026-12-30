"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Boxes, Search, RefreshCw, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import type { Incident, Order } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export default function OrdersPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { setIncidents(await api.getIncidents()); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load linked orders"); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const orders = useMemo(() => {
    const unique = new Map<string, { order: Order; incident: Incident }>();
    incidents.forEach((incident) => {
      if (incident.order && !unique.has(incident.order.id)) unique.set(incident.order.id, { order: incident.order, incident });
    });
    return [...unique.values()].filter(({ order }) => !search || order.externalOrderId.toLowerCase().includes(search.toLowerCase()));
  }, [incidents, search]);

  return <>
    <div className="page-heading"><div><div className="eyebrow">COMMERCE OPERATIONS</div><h1>Orders</h1><p>Orders associated with detected incidents.</p></div><button className="button button-secondary" onClick={() => void load()} disabled={loading}><RefreshCw size={16} /> Refresh</button></div>
    <div className="notice"><Boxes size={17} /><span>This view shows orders linked to incidents. A complete all-orders view requires a dedicated orders listing endpoint in the backend.</span></div>
    <div className="panel list-panel"><div className="filter-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search external order ID..." /></div><span className="muted-copy">{orders.length} linked orders</span></div>
      {error && <div className="inline-error">{error}</div>}
      {loading ? <div className="loading-list p-5">{[1,2,3].map((n) => <div className="skeleton-row" key={n}><span /><span /><span /></div>)}</div> : orders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>ORDER</th><th>AMOUNT</th><th>ORDER STATUS</th><th>PAYMENT</th><th>LAST UPDATED</th><th>INCIDENT</th></tr></thead><tbody>{orders.map(({ order, incident }) => <tr key={order.id}><td><strong className="table-order">{order.externalOrderId}</strong><small className="block text-xs text-muted">{order.id.slice(0,8)}…</small></td><td>{formatMoney(order.amount, order.currency)}</td><td><StatusBadge value={order.status} /></td><td><StatusBadge value={order.paymentStatus} /></td><td><span className="table-date">{formatDate(order.updatedAt || order.createdAt)}</span></td><td><Link href={`/incidents/${incident.id}`} className="text-link">View incident <ArrowUpRight size={14}/></Link></td></tr>)}</tbody></table></div> : <div className="empty-state"><span className="empty-icon"><Boxes size={22}/></span><strong>No linked orders</strong><p>Orders appear here when they are associated with incidents.</p></div>}
    </div>
  </>;
}