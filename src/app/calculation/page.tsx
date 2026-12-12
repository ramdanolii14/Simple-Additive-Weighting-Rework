"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { useWorkspace } from "@/components/workspace-provider";
import type { SawResponse } from "@/lib/types";

export default function CalculationPage() {
  const { criteria, alternatives, scores, lastResult, setResult, ready, requireWeight100 } = useWorkspace();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const weightTotal = criteria.reduce((sum, item) => sum + item.weight, 0);
  const validWeights = Number.isFinite(weightTotal) && criteria.every((item) => Number.isFinite(item.weight) && item.weight >= 0) && (!requireWeight100 || Math.abs(weightTotal - 100) < 0.000001);
  const missingNames = criteria.some((item) => !item.name.trim()) || alternatives.some((item) => !item.name.trim());
  const missingScores = alternatives.some((alternative) => criteria.some((criterion) => {
    const value = Number(scores[alternative.id]?.[criterion.id]);
    return !Number.isInteger(value) || value < 1 || value > 5;
  }));
  const canCalculate = ready && criteria.length > 0 && alternatives.length > 0 && validWeights && weightTotal > 0 && !missingNames && !missingScores;

  async function calculate() {
    setError("");
    if (!canCalculate) {
      setError("Periksa kembali data alternatif, kriteria, bobot, dan nilai penilaian. Semua nama harus diisi, total bobot harus valid, dan seluruh nilai harus berupa bilangan bulat 1 sampai 5.");
      return;
    }

    setBusy(true);
    const payload = {
      criteria: criteria.map((criterion) => ({
        id: criterion.id,
        name: criterion.name.trim(),
        weight: criterion.weight,
        type: criterion.type
      })),
      alternatives: alternatives.map((alternative) => ({
        id: alternative.id,
        name: alternative.name.trim(),
        scores: criteria.map((criterion) => Number(scores[alternative.id]?.[criterion.id]))
      }))
    };

    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json() as SawResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "Perhitungan tidak dapat diselesaikan.");
      setResult(data);
      router.push("/results");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Terjadi kesalahan saat menghitung SAW.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="PROSES SAW / 05"
        title="Perhitungan SAW"
        description="Tinjau kelengkapan data, bentuk matriks keputusan, lalu jalankan proses normalisasi dan perhitungan nilai preferensi."
      />
      <div className="calculation-layout">
        <section className="surface-card calculation-card">
          <div className="card-heading"><div><h2>Validasi data</h2><p>Persyaratan sebelum perhitungan dijalankan</p></div><span className="subtle-tag">PRE-CALCULATION</span></div>
          <div className="validation-list">
            <ValidationItem label="Minimal satu alternatif" valid={alternatives.length > 0} detail={`${alternatives.length} alternatif`} />
            <ValidationItem label="Minimal satu kriteria" valid={criteria.length > 0} detail={`${criteria.length} kriteria`} />
            <ValidationItem label="Nama data terisi" valid={!missingNames && alternatives.length > 0 && criteria.length > 0} detail={missingNames ? "Ada nama yang belum diisi" : "Nama alternatif dan kriteria tersedia"} />
            <ValidationItem label="Total bobot lebih dari nol" valid={validWeights && weightTotal > 0} detail={`Total input: ${Number.isFinite(weightTotal) ? weightTotal.toLocaleString("id-ID", { maximumFractionDigits: 4 }) : "Tidak valid"}${requireWeight100 ? " / 100" : ""}` } />
            <ValidationItem label="Seluruh nilai berada pada skala 1 sampai 5" valid={!missingScores && totalCellCount(alternatives.length, criteria.length) > 0} detail={`${validScoreCount(alternatives, criteria, scores)} / ${alternatives.length * criteria.length} nilai valid`} />
          </div>
          {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
          <button className="button button-dark button-wide" onClick={calculate} disabled={!canCalculate || busy}>
            {busy ? "Menghitung..." : "Jalankan perhitungan SAW"}
          </button>
          {lastResult ? <p className="saved-result-line">Hasil perhitungan sebelumnya tersedia. Perubahan pada data akan menghapus hasil tersebut.</p> : null}
        </section>

        <section className="surface-card formula-section">
          <div className="card-heading"><div><h2>Rumus yang digunakan</h2><p>Normalisasi sesuai jenis kriteria</p></div></div>
          <div className="formula-row"><span className="formula-symbol">Benefit</span><strong>rᵢⱼ = xᵢⱼ / max(xⱼ)</strong></div>
          <div className="formula-row"><span className="formula-symbol">Cost</span><strong>rᵢⱼ = min(xⱼ) / xᵢⱼ</strong></div>
          <div className="formula-row formula-final"><span className="formula-symbol">Preferensi</span><strong>Vᵢ = Σ(wⱼ × rᵢⱼ)</strong></div>
          <p className="formula-explanation">Bobot dinormalisasi terlebih dahulu sehingga jumlah seluruh bobot menjadi 1. Alternatif diurutkan berdasarkan nilai preferensi dari terbesar ke terkecil.</p>
        </section>
      </div>

      <section className="surface-card decision-matrix-preview">
        <div className="card-heading"><div><h2>Matriks keputusan (X)</h2><p>Nilai awal berdasarkan alternatif dan kriteria</p></div><Link className="text-link" href="/assessments">Ubah penilaian <span aria-hidden="true">→</span></Link></div>
        {criteria.length === 0 || alternatives.length === 0 ? <div className="empty-inline">Tambahkan alternatif dan kriteria sebelum membentuk matriks.</div> : (
          <div className="table-scroll matrix-scroll"><table className="data-table matrix-table"><thead><tr><th className="matrix-name">Alternatif</th>{criteria.map((criterion, index) => <th key={criterion.id}><span>C{index + 1}</span><small>{criterion.name}</small></th>)}</tr></thead><tbody>{alternatives.map((alternative) => <tr key={alternative.id}><td className="matrix-alternative"><strong>{alternative.name}</strong><small>{alternative.code}</small></td>{criteria.map((criterion) => <td className="numeric-cell" key={criterion.id}>{scores[alternative.id]?.[criterion.id] || "-"}</td>)}</tr>)}</tbody></table></div>
        )}
      </section>
    </>
  );
}

function ValidationItem({ label, valid, detail }: { label: string; valid: boolean; detail: string }) {
  return <div className="validation-item"><span className={`validation-icon ${valid ? "valid" : "invalid"}`}>{valid ? "OK" : "!"}</span><div><strong>{label}</strong><small>{detail}</small></div><span className={`validation-state ${valid ? "text-success" : "text-danger"}`}>{valid ? "Valid" : "Periksa"}</span></div>;
}

function totalCellCount(alternatives: number, criteria: number) {
  return alternatives * criteria;
}

function validScoreCount(
  alternatives: Array<{ id: string }>,
  criteria: Array<{ id: string }>,
  scores: Record<string, Record<string, string>>
) {
  return alternatives.reduce((count, alternative) => count + criteria.filter((criterion) => {
    const value = Number(scores[alternative.id]?.[criterion.id]);
    return Number.isInteger(value) && value >= 1 && value <= 5;
  }).length, 0);
}
