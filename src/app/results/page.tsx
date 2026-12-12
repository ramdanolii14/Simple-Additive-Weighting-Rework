"use client";

import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { useWorkspace } from "@/components/workspace-provider";
import { RankingChart } from "@/components/ranking-chart";
import { WeightPieChart } from "@/components/weight-pie-chart";

export default function ResultsPage() {
  const { criteria, scores, lastResult, ready } = useWorkspace();

  function exportCsv() {
    if (!lastResult) return;
    const quote = (value: unknown) => {
      const text = String(value ?? "");
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const criterionHeaders = criteria.map((criterion, index) => `C${index + 1} ${criterion.name}`);
    const rows = [
      ["Peringkat", "Alternatif", ...criterionHeaders, ...criterionHeaders.map((name) => `Normalisasi ${name}`), ...criterionHeaders.map((name) => `Nilai terbobot ${name}`), "Nilai preferensi"],
      ...lastResult.results.map((result) => {
        const rawValues = criteria.map((criterion) => scores[result.alternative_id]?.[criterion.id] ?? "");
        return [result.rank, result.alternative_name, ...rawValues, ...result.normalized_scores, ...result.weighted_scores, result.final_score];
      })
    ];
    const csv = "\uFEFF" + rows.map((row) => row.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "hasil-perhitungan-saw.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeading
        eyebrow="OUTPUT KEPUTUSAN / 06"
        title="Hasil perangkingan"
        description="Peringkat alternatif berdasarkan nilai preferensi yang dihitung dari bobot dan matriks penilaian."
        action={lastResult ? <button className="button button-dark" onClick={exportCsv}>Ekspor CSV</button> : null}
      />
      {!ready ? <div className="surface-card loading-state">Memuat hasil...</div> : !lastResult || lastResult.results.length === 0 ? (
        <section className="surface-card empty-result">
          <div className="empty-icon">Σ</div>
          <h2>Belum ada hasil perhitungan</h2>
          <p>Lengkapi alternatif, kriteria, bobot, dan penilaian sebelum menjalankan metode SAW.</p>
          <Link className="button button-dark" href="/calculation">Buka perhitungan SAW</Link>
        </section>
      ) : (
        <>
          <section className="winner-panel">
            <div className="winner-left"><p className="eyebrow">REKOMENDASI UTAMA</p><h2>{lastResult.results[0].alternative_name}</h2><p>Alternatif dengan nilai preferensi tertinggi pada data saat ini.</p></div>
            <div className="winner-value"><strong>{lastResult.results[0].final_score.toFixed(6)}</strong><span>Nilai preferensi</span></div>
          </section>

          <section className="surface-card chart-surface">
            <div className="card-heading"><div><h2>Grafik nilai preferensi</h2><p>Perbandingan skor setiap alternatif pada hasil perhitungan SAW.</p></div><span className="subtle-tag">RANKING CHART</span></div>
            <RankingChart items={lastResult.results.map((result) => ({ id: result.alternative_id, name: result.alternative_name, rank: result.rank, score: result.final_score }))} />
          </section>

          <section className="surface-card">
            <div className="card-heading"><div><h2>Peringkat alternatif</h2><p>Urutan dari nilai preferensi tertinggi</p></div><span className="subtle-tag">RANKING</span></div>
            <div className="table-scroll"><table className="data-table ranking-table"><thead><tr><th>Peringkat</th><th>Alternatif</th><th>Nilai preferensi</th><th>Proporsi skor</th></tr></thead><tbody>{lastResult.results.map((result) => {
              const share = lastResult.results[0].final_score > 0 ? result.final_score / lastResult.results[0].final_score * 100 : 0;
              return <tr key={result.alternative_id}><td><span className={`rank-number ${result.rank === 1 ? "rank-first" : ""}`}>{String(result.rank).padStart(2, "0")}</span></td><td><strong>{result.alternative_name}</strong></td><td className="numeric-cell strong-number">{result.final_score.toFixed(6)}</td><td><div className="rank-bar-cell"><span className="rank-bar"><i style={{ width: `${Math.max(0, Math.min(share, 100))}%` }} /></span><small>{share.toFixed(2)}%</small></div></td></tr>;
            })}</tbody></table></div>
          </section>

          <section className="surface-card chart-surface">
            <div className="card-heading"><div><h2>Bobot normalisasi</h2><p>Visualisasi proporsi setiap kriteria setelah bobot dinormalisasi terhadap jumlah bobot input.</p></div><span className="subtle-tag">WEIGHT DISTRIBUTION</span></div>
            <WeightPieChart items={lastResult.normalized_weights.map((weight) => ({ id: weight.criterion_id, label: weight.name, weight: weight.normalized_weight }))} />
          </section>

          <MatrixResult title="Matriks keputusan (X)" subtitle="Nilai awal setiap alternatif" rows={lastResult.decision_matrix} criteria={criteria.map((item) => item.name)} />
          <MatrixResult title="Matriks normalisasi (R)" subtitle="Hasil normalisasi berdasarkan benefit dan cost" rows={lastResult.normalization_matrix} criteria={criteria.map((item) => item.name)} />
          <MatrixResult title="Matriks terbobot" subtitle="Nilai normalisasi dikalikan bobot normalisasi" rows={lastResult.weighted_matrix} criteria={criteria.map((item) => item.name)} />
          <div className="page-actions"><Link className="button button-outline" href="/assessments">Ubah penilaian</Link><Link className="button button-dark" href="/calculation">Hitung ulang</Link></div>
        </>
      )}
    </>
  );
}

function MatrixResult({
  title,
  subtitle,
  rows,
  criteria
}: {
  title: string;
  subtitle: string;
  rows: Array<{ alternative_id: string; name: string; values: number[] }>;
  criteria: string[];
}) {
  return (
    <section className="surface-card">
      <div className="card-heading"><div><h2>{title}</h2><p>{subtitle}</p></div></div>
      <div className="table-scroll matrix-scroll"><table className="data-table"><thead><tr><th>Alternatif</th>{criteria.map((name, index) => <th key={index}><span>C{index + 1}</span><small>{name}</small></th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row.alternative_id}><td><strong>{row.name}</strong></td>{row.values.map((value, index) => <td className="numeric-cell" key={index}>{value.toFixed(6)}</td>)}</tr>)}</tbody></table></div>
    </section>
  );
}
