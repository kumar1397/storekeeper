"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, AlertTriangle, Boxes, ChevronDown, Command, LayoutDashboard, Menu, Settings2, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: AlertTriangle },
  { href: "/orders", label: "Orders", icon: Boxes }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <aside className="sidebar">
      <Link href="/" className="brand" onClick={() => setMobileOpen(false)}>
        <span className="brand-mark"><ShieldCheck size={21} /></span>
        <span><strong>storekeeper</strong><small>COMMERCE RELIABILITY</small></span>
      </Link>
      <div className="workspace-switch">
        <div className="workspace-avatar">SD</div>
        <div className="min-w-0"><strong>StoreKeeper Demo</strong><small>Demo workspace</small></div>
        <ChevronDown size={15} className="ml-auto text-muted" />
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">
        {nav.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={cn("nav-item", active && "nav-item-active")}>
              <Icon size={18} /><span>{item.label}</span>
              {item.href === "/incidents" && <span className="nav-dot" />}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="status-card">
          <div className="status-card-icon"><Activity size={17} /></div>
          <div><strong>System monitoring</strong><small>Event pipeline overview</small></div>
          <span className="pulse-dot" />
        </div>
        <Link href="/settings" className={cn("nav-item", pathname === "/settings" && "nav-item-active")}>
          <Settings2 size={18} /><span>Settings</span>
        </Link>
        <div className="profile-row">
          <div className="profile-avatar">SK</div>
          <div><strong>Workspace admin</strong><small>Administrator</small></div>
          <span className="profile-menu">•••</span>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="app-frame">
      {sidebar}
      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}
      <div className={cn("mobile-sidebar", mobileOpen && "mobile-sidebar-open")}>
        <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={20} /></button>
        {sidebar}
      </div>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-sep">/</span><strong>{pathname === "/" ? "Overview" : pathname.startsWith("/incidents") ? "Incidents" : pathname.startsWith("/orders") ? "Orders" : "Settings"}</strong></div>
          <div className="topbar-right">
            <span className="environment"><span className="pulse-dot" /> API environment</span>
            <div className="top-avatar">SK</div>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="footer"><span>© 2026 StoreKeeper</span><span>Commerce reliability, made visible.</span></footer>
      </main>
    </div>
  );
}