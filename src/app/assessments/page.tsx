"use client";

import { PageHeading } from "@/components/page-heading";
import { useWorkspace } from "@/components/workspace-provider";

export default function AssessmentsPage() {
  const { alternatives, criteria, scores, updateScore, ready } = useWorkspace();
  const total = alternatives.length * criteria.length;
  const filled = alternatives.reduce((count, alternative) => count + criteria.filter((criterion) => {
    const score = Number(scores[alternative.id]?.[criterion.id]);
    return Number.isFinite(score) && score > 0;
  }).length, 0);

  return (
    <>
      <PageHeading
        eyebrow="DATA PENILAIAN / 04"
        title="Penilaian alternatif"
        description="Masukkan nilai setiap alternatif berdasarkan seluruh kriteria. Nilai harus berupa angka positif agar normalisasi SAW dapat dihitung."
      />
      <section className="surface-card">
        <div className="card-heading"><div><h2>Matriks keputusan</h2><p>Isi setiap sel dengan nilai yang sudah ditetapkan</p></div><span className="progress-count">{filled} / {total} terisi</span></div>
        {!ready ? <div className="loading-state">Memuat data...</div> : alternatives.length === 0 || criteria.length === 0 ? (
          <div className="empty-state"><h3>Data belum lengkap</h3><p>Tambahkan minimal satu alternatif dan satu kriteria sebelum mengisi penilaian.</p><a className="button button-dark" href="/alternatives">Kelola data</a></div>
        ) : (
          <div className="table-scroll matrix-scroll">
            <table className="data-table matrix-table">
              <thead><tr><th className="matrix-name">Alternatif</th>{criteria.map((criterion, index) => <th key={criterion.id}><span>C{index + 1}</span><small>{criterion.name || `Kriteria ${index + 1}`}</small><em>{criterion.type}</em></th>)}</tr></thead>
              <tbody>{alternatives.map((alternative) => (
                <tr key={alternative.id}>
                  <td className="matrix-alternative"><strong>{alternative.name || alternative.code}</strong><small>{alternative.code} {alternative.ecosystem ? `· ${alternative.ecosystem}` : ""}</small></td>
                  {criteria.map((criterion) => (
                    <td key={criterion.id}><input className="field-input score-input" type="number" min="0.000000001" step="any" value={scores[alternative.id]?.[criterion.id] ?? ""} onChange={(event) => updateScore(alternative.id, criterion.id, event.target.value)} placeholder="Nilai" aria-label={`${alternative.name}, ${criterion.name}`} /></td>
                  ))}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        <div className="matrix-footer"><div className="progress-track"><span style={{ width: `${total ? (filled / total) * 100 : 0}%` }} /></div><span>{total ? Math.round((filled / total) * 100) : 0}% lengkap</span></div>
      </section>
      <div className="page-actions"><span className="muted-text">Nilai penilaian tersimpan otomatis saat diubah.</span><a className="button button-dark" href="/calculation">Ke perhitungan SAW <span aria-hidden="true">→</span></a></div>
    </>
  );
}
