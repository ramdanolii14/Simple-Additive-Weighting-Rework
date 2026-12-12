"use client";

import { PageHeading } from "@/components/page-heading";
import { WeightPieChart } from "@/components/weight-pie-chart";
import { useWorkspace } from "@/components/workspace-provider";

export default function WeightsPage() {
  const { criteria, updateCriterion, ready, requireWeight100, setRequireWeight100 } = useWorkspace();
  const total = criteria.reduce((sum, criterion) => sum + (Number.isFinite(criterion.weight) ? criterion.weight : 0), 0);
  const valid = total > 0 && criteria.every((criterion) => criterion.weight >= 0);

  return (
    <>
      <PageHeading
        eyebrow="MODEL KEPUTUSAN / 03"
        title="Bobot kriteria"
        description="Atur tingkat kepentingan setiap kriteria. Bobot akan dinormalisasi otomatis saat perhitungan SAW dijalankan."
      />
      <section className="surface-card">
        <div className="card-heading"><div><h2>Distribusi bobot</h2><p>Bobot relatif untuk setiap kriteria</p></div><span className="subtle-tag">WEIGHT CONFIGURATION</span></div>
        {!ready ? <div className="loading-state">Memuat data...</div> : criteria.length === 0 ? <div className="empty-state"><h3>Belum ada kriteria</h3><p>Tambahkan kriteria sebelum mengatur bobot.</p><a className="button button-dark" href="/criteria">Kelola kriteria</a></div> : (
          <div className="weight-list">
            {criteria.map((criterion, index) => {
              const ratio = total > 0 ? (criterion.weight / total) * 100 : 0;
              return (
                <div className="weight-row" key={criterion.id}>
                  <div className="weight-title"><span className="code-chip">C{index + 1}</span><div><strong>{criterion.name || `Kriteria ${index + 1}`}</strong><small>{criterion.type === "benefit" ? "Benefit" : "Cost"}</small></div></div>
                  <div className="weight-input-wrap"><input className="field-input weight-input" type="number" min="0" step="any" value={criterion.weight} onChange={(event) => updateCriterion(criterion.id, { weight: event.target.value === "" ? 0 : Number(event.target.value) })} aria-label={`Bobot ${criterion.name}`} /><span>Bobot</span></div>
                  <div className="weight-share"><div className="weight-track"><span style={{ width: `${Math.max(0, Math.min(ratio, 100))}%` }} /></div><strong>{ratio.toFixed(2)}%</strong></div>
                </div>
              );
            })}
          </div>
        )}
        <label className="weight-policy"><input type="checkbox" checked={requireWeight100} onChange={(event) => setRequireWeight100(event.target.checked)} /><span>Wajibkan total bobot input = 100 sebelum perhitungan</span></label>
        <div className="weight-total">
          <div><span>Total bobot input</span><strong>{total.toLocaleString("id-ID", { maximumFractionDigits: 4 })}</strong></div>
          <div><span>Jumlah bobot normalisasi</span><strong className={valid ? "text-success" : "text-danger"}>{valid ? "100.00%" : "Belum valid"}</strong></div>
        </div>
      </section>
      <section className="surface-card chart-surface">
        <div className="card-heading"><div><h2>Visualisasi persentase bobot</h2><p>Distribusi setiap kriteria dari total bobot, diperbarui langsung saat nilai berubah.</p></div><span className="subtle-tag">LIVE DISTRIBUTION</span></div>
        <WeightPieChart items={criteria.map((criterion) => ({ id: criterion.id, label: criterion.name || "Kriteria tanpa nama", weight: criterion.weight }))} />
      </section>
      <div className="formula-card"><div><p className="eyebrow">NORMALISASI BOBOT</p><h3>wj = bobot kriteria / total seluruh bobot</h3><p>Bobot akan diubah menjadi proporsi dengan total 1. Matikan validasi total 100 untuk menggunakan skala bobot relatif lainnya.</p></div></div>
      <div className="page-actions"><span className="muted-text">Bobot nol diperbolehkan, tetapi total seluruh bobot harus lebih dari nol.</span><a className="button button-outline" href="/assessments">Lanjut ke penilaian <span aria-hidden="true">→</span></a></div>
    </>
  );
}
