import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { DashboardContent } from "@/components/dashboard-content";

export default function HomePage() {
  return (
    <>
      <PageHeading
        eyebrow="DECISION SUPPORT SYSTEM"
        title="Dashboard"
        description="Kelola data keputusan dan jalankan perhitungan Simple Additive Weighting dalam satu workspace."
      />
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="hero-kicker">METODE PENGAMBILAN KEPUTUSAN</p>
          <h2>Ubah data menjadi keputusan yang terukur.</h2>
          <p>Susun alternatif, tentukan kriteria, atur bobot, dan bandingkan hasilnya secara transparan.</p>
          <Link href="/alternatives" className="button button-light">Mulai kelola data <span aria-hidden="true">→</span></Link>
        </div>
        <div className="hero-formula" aria-label="Rumus nilai preferensi SAW">
          <span className="formula-label">PREFERENCE VALUE</span>
          <strong>V<sub>i</sub> = Σ(w<sub>j</sub> × r<sub>ij</sub>)</strong>
          <span className="formula-caption">Normalisasi × bobot, dijumlahkan untuk setiap alternatif.</span>
        </div>
      </section>
      <DashboardContent />
    </>
  );
}
