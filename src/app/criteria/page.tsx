"use client";

import { PageHeading } from "@/components/page-heading";
import { useWorkspace } from "@/components/workspace-provider";

export default function CriteriaPage() {
  const { criteria, addCriterion, removeCriterion, updateCriterion, ready } = useWorkspace();

  return (
    <>
      <PageHeading
        eyebrow="DATA MASTER / 02"
        title="Kriteria"
        description="Tentukan atribut penilaian dan arah setiap kriteria. Benefit mengutamakan nilai tinggi, sedangkan cost mengutamakan nilai rendah."
        action={<button className="button button-dark" onClick={addCriterion}>+ Tambah kriteria</button>}
      />
      <section className="surface-card">
        <div className="card-heading"><div><h2>Daftar kriteria</h2><p>{criteria.length} kriteria digunakan dalam matriks keputusan</p></div><span className="subtle-tag">ATRIBUT PENILAIAN</span></div>
        {!ready ? <div className="loading-state">Memuat data...</div> : criteria.length === 0 ? (
          <div className="empty-state"><h3>Belum ada kriteria</h3><p>Tambahkan kriteria yang akan digunakan dalam penilaian.</p><button className="button button-dark" onClick={addCriterion}>Tambah kriteria</button></div>
        ) : (
          <div className="table-scroll">
            <table className="data-table criteria-table">
              <thead><tr><th className="col-code">Kode</th><th>Nama kriteria</th><th>Deskripsi</th><th className="col-type">Jenis</th><th className="col-action">Aksi</th></tr></thead>
              <tbody>{criteria.map((criterion, index) => (
                <tr key={criterion.id}>
                  <td><span className="code-chip">C{index + 1}</span></td>
                  <td><input aria-label={`Nama kriteria ${index + 1}`} className="field-input" value={criterion.name} onChange={(event) => updateCriterion(criterion.id, { name: event.target.value })} placeholder="Nama kriteria" /></td>
                  <td><input aria-label={`Deskripsi kriteria ${index + 1}`} className="field-input" value={criterion.description} onChange={(event) => updateCriterion(criterion.id, { description: event.target.value })} placeholder="Deskripsi singkat" /></td>
                  <td><select aria-label={`Jenis kriteria ${index + 1}`} className="field-select" value={criterion.type} onChange={(event) => updateCriterion(criterion.id, { type: event.target.value as "benefit" | "cost" })}><option value="benefit">Benefit</option><option value="cost">Cost</option></select></td>
                  <td><button className="button button-danger button-small" onClick={() => removeCriterion(criterion.id)}>Hapus</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
      <div className="info-grid">
        <div className="info-card"><span className="type-badge benefit">BENEFIT</span><h3>Nilai lebih tinggi lebih baik</h3><p>Normalisasi menggunakan nilai alternatif dibagi nilai maksimum pada kriteria.</p></div>
        <div className="info-card"><span className="type-badge cost">COST</span><h3>Nilai lebih rendah lebih baik</h3><p>Normalisasi menggunakan nilai minimum pada kriteria dibagi nilai alternatif.</p></div>
      </div>
      <div className="page-actions"><span className="muted-text">Bobot setiap kriteria dikelola pada halaman Bobot.</span><a className="button button-outline" href="/weights">Atur bobot <span aria-hidden="true">→</span></a></div>
    </>
  );
}
