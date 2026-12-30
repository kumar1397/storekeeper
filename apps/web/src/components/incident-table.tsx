"use client";

import Link from "next/link";
import { ArrowUpRight, Inbox } from "lucide-react";
import type { Incident } from "@/lib/types";
import { formatDate, shortId } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export function IncidentTable({ incidents, compact = false }: { incidents: Incident[]; compact?: boolean }) {
  if (!incidents.length) {
    return <div className="empty-state"><span className="empty-icon"><Inbox size={22} /></span><strong>No incidents found</strong><p>When StoreKeeper detects a commerce issue, it will appear here.</p></div>;
  }
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead><tr><th>INCIDENT</th><th>SEVERITY</th><th>STATUS</th><th>ORDER</th><th>CREATED</th><th /></tr></thead>
        <tbody>
          {incidents.slice(0, compact ? 5 : undefined).map((incident) => (
            <tr key={incident.id}>
              <td><Link href={`/incidents/${incident.id}`} className="table-primary">{incident.title || incident.type}<small>{incident.type.replaceAll("_", " ")} · {shortId(incident.id)}</small></Link></td>
              <td><StatusBadge value={incident.severity} /></td>
              <td><StatusBadge value={incident.status} /></td>
              <td><span className="table-order">{incident.order?.externalOrderId || "No linked order"}</span></td>
              <td><span className="table-date">{formatDate(incident.createdAt)}</span></td>
              <td><Link href={`/incidents/${incident.id}`} className="table-action" aria-label="View incident"><ArrowUpRight size={17} /></Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}