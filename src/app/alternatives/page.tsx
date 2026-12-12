"use client";

import { PageHeading } from "@/components/page-heading";
import { useWorkspace } from "@/components/workspace-provider";

export default function AlternativesPage() {
  const { alternatives, addAlternative, removeAlternative, updateAlternative, ready } = useWorkspace();

  return (
    <>
      <PageHeading
        eyebrow="DATA MASTER / 01"
        title="Alternatif"
        description="Kelola pilihan yang akan dievaluasi. Nama, kode, dan ekosistem setiap alternatif dapat diubah."
        action={<button className="button button-dark" onClick={addAlternative}>+ Tambah alternatif</button>}
      />
      <section className="surface-card">
        <div className="card-heading"><div><h2>Daftar alternatif</h2><p>{alternatives.length} alternatif terdaftar</p></div><span className="subtle-tag">DATA MASTER</span></div>
        {!ready ? <div className="loading-state">Memuat data...</div> : alternatives.length === 0 ? (
          <div className="empty-state"><h3>Belum ada alternatif</h3><p>Tambahkan alternatif untuk mulai menyusun perbandingan.</p><button className="button button-dark" onClick={addAlternative}>Tambah alternatif</button></div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th className="col-code">Kode</th><th>Nama alternatif</th><th>Bahasa / ekosistem</th><th className="col-action">Aksi</th></tr></thead>
              <tbody>{alternatives.map((alternative, index) => (
                <tr key={alternative.id}>
                  <td><input aria-label={`Kode alternatif ${index + 1}`} className="field-input code-input" value={alternative.code || `A${index + 1}`} onChange={(event) => updateAlternative(alternative.id, { code: event.target.value })} /></td>
                  <td><input aria-label={`Nama alternatif ${index + 1}`} className="field-input" value={alternative.name} onChange={(event) => updateAlternative(alternative.id, { name: event.target.value })} placeholder="Nama alternatif" /></td>
                  <td><input aria-label={`Ekosistem ${index + 1}`} className="field-input" value={alternative.ecosystem} onChange={(event) => updateAlternative(alternative.id, { ecosystem: event.target.value })} placeholder="Bahasa atau ekosistem" /></td>
                  <td><button className="button button-danger button-small" onClick={() => removeAlternative(alternative.id)}>Hapus</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
      <div className="page-actions"><span className="muted-text">Perubahan tersimpan otomatis pada browser.</span><a className="button button-outline" href="/criteria">Lanjut ke kriteria <span aria-hidden="true">→</span></a></div>
    </>
  );
}
