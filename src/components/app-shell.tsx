"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useWorkspace } from "@/components/workspace-provider";

const navigation = [
  { href: "/", label: "Dashboard", number: "00" },
  { href: "/alternatives", label: "Alternatif", number: "01" },
  { href: "/criteria", label: "Kriteria", number: "02" },
  { href: "/weights", label: "Bobot", number: "03" },
  { href: "/assessments", label: "Penilaian", number: "04" },
  { href: "/calculation", label: "Perhitungan", number: "05" },
  { href: "/results", label: "Hasil", number: "06" }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { resetWorkspace, ready } = useWorkspace();

  function handleReset() {
    if (window.confirm("Reset seluruh data workspace ke konfigurasi awal?")) resetWorkspace();
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link href="/" className="brand-lockup">
          <span className="brand-mark">SAW</span>
          <span className="brand-text">
            <strong>Decision Maker</strong>
            <small>Simple Additive Weighting</small>
          </span>
        </Link>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Navigasi utama">
          {navigation.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={`nav-link${active ? " active" : ""}`}>
                <span className="nav-number">{item.number}</span>
                <span>{item.label}</span>
                {active ? <span className="active-indicator" /> : null}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>{ready ? "Workspace tersimpan lokal" : "Memuat workspace"}</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">SPK <span>/</span> {navigation.find((item) => item.href === pathname)?.label ?? "Workspace"}</div>
          <button className="button button-quiet button-small" onClick={handleReset} disabled={!ready}>
            Reset workspace
          </button>
        </header>
        <div className="main-content">{children}</div>
        <footer className="site-footer">
          <span>Simple Additive Weighting Decision Maker</span>
          <span>Data tersimpan pada browser ini</span>
        </footer>
      </main>
    </div>
  );
}
