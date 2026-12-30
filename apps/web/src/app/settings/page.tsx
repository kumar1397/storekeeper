"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Server, ShieldCheck } from "lucide-react";
import { API_URL } from "@/lib/api";
import { useToast } from "@/components/providers";

export default function SettingsPage() {
  const [copied, setCopied] = useState(false);
  const { notify } = useToast();
  async function copy() {
    await navigator.clipboard.writeText(API_URL);
    setCopied(true); notify("API URL copied");
    window.setTimeout(() => setCopied(false), 1600);
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow">CONFIGURATION</div><h1>Settings</h1><p>Review your local StoreKeeper frontend connection.</p></div></div>
    <div className="settings-grid">
      <section className="panel settings-panel"><div className="settings-heading"><span className="settings-icon"><Server size={19}/></span><div><h2>API connection</h2><p>Frontend requests are sent directly to your NestJS backend.</p></div></div><label className="field-label">API base URL</label><div className="copy-field"><code>{API_URL}</code><button className="button button-secondary button-small" onClick={() => void copy()}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? "Copied" : "Copy"}</button></div><p className="field-help">Configure this value in <code>.env.local</code> using <code>NEXT_PUBLIC_API_URL</code>, then restart the Next.js development server.</p><div className="connection-tip"><ShieldCheck size={17}/><span>Keep secrets such as GEMINI_API_KEY on the backend. Never expose them in NEXT_PUBLIC environment variables.</span></div></section>
      <section className="panel settings-panel"><div className="settings-heading"><span className="settings-icon"><ExternalLink size={19}/></span><div><h2>Backend endpoints</h2><p>Routes used by this frontend.</p></div></div><div className="endpoint-list">{["GET /incidents","GET /incidents/:id","GET /incidents/:id/analyze","POST /incidents/:id/ai-recover","POST /incidents/:id/retry","PATCH /incidents/:id/resolve"].map((route) => <code key={route}>{route}</code>)}</div></section>
    </div>
  </>;
}