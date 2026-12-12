"use client";

import Link from "next/link";
import { useWorkspace } from "@/components/workspace-provider";

export function DashboardContent() {
  const { criteria, alternatives, scores, lastResult, ready } = useWorkspace();
  const filled = alternatives.reduce((count, alternative) => {
    return count + criteria.filter((criterion) => {
      const value = Number(scores[alternative.id]?.[criterion.id]);
      return Number.isInteger(value) && value >= 1 && value <= 5;
    }).length;
  }, 0);
  const total = alternatives.length * criteria.length;
  const progress = total ? Math.round((filled / total) * 100) : 0;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">Alternatif</span><strong>{ready ? alternatives.length : "..."}</strong><span className="stat-foot">Pilihan yang dibandingkan</span></div>
        <div className="stat-card"><span className="stat-label">Kriteria</span><strong>{ready ? criteria.length : "..."}</strong><span className="stat-foot">Atribut penilaian</span></div>
        <div className="stat-card"><span className="stat-label">Data penilaian</span><strong>{ready ? `${filled}/${total}` : "..."}</strong><span className="stat-foot">{progress}% matriks terisi</span></div>
        <div className="stat-card"><span className="stat-label">Status hasil</span><strong className="stat-word">{lastResult ? "Tersedia" : "Belum ada"}</strong><span className="stat-foot">Perhitungan terakhir</span></div>
      </div>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">WORKFLOW</p><h2>Langkah pengambilan keputusan</h2></div></div>
        <div className="workflow-grid">
          {[
            { number: "01", title: "Alternatif", text: "Tambahkan dan kelola pilihan yang akan dibandingkan.", href: "/alternatives", action: "Kelola alternatif" },
            { number: "02", title: "Kriteria dan bobot", text: "Tentukan atribut, jenis benefit atau cost, serta tingkat kepentingan.", href: "/criteria", action: "Atur kriteria" },
            { number: "03", title: "Penilaian", text: "Masukkan nilai setiap alternatif untuk seluruh kriteria.", href: "/assessments", action: "Isi penilaian" },
            { number: "04", title: "Perhitungan dan hasil", text: "Normalisasi matriks, hitung preferensi, lalu lihat peringkat.", href: "/calculation", action: "Jalankan SAW" }
          ].map((step) => (
            <Link href={step.href} key={step.number} className="workflow-card">
              <span className="workflow-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <span className="text-link">{step.action} <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      {lastResult?.results?.[0] ? (
        <section className="result-preview">
          <div><p className="eyebrow">HASIL TERAKHIR</p><h2>{lastResult.results[0].alternative_name}</h2><p>Alternatif dengan nilai preferensi tertinggi pada perhitungan terakhir.</p></div>
          <div className="preview-score"><strong>{lastResult.results[0].final_score.toFixed(4)}</strong><span>Nilai preferensi</span></div>
          <Link href="/results" className="button button-light">Lihat hasil</Link>
        </section>
      ) : null}
    </>
  );
}
