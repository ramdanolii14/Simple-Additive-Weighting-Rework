import type { Alternative, Criterion, WorkspaceState } from "@/lib/types";

export const DEFAULT_CRITERIA: Criterion[] = [
  {
    id: "c1",
    name: "Kemudahan Dipelajari",
    description: "Kemudahan memahami konsep, struktur, bahasa, dan cara penggunaan framework.",
    type: "benefit",
    weight: 25
  },
  {
    id: "c2",
    name: "Dokumentasi dan Komunitas",
    description: "Kelengkapan dokumentasi, tutorial, forum, dan dukungan komunitas.",
    type: "benefit",
    weight: 20
  },
  {
    id: "c3",
    name: "Prospek Karier",
    description: "Peluang penggunaan framework pada kebutuhan industri dan lowongan pekerjaan.",
    type: "benefit",
    weight: 25
  },
  {
    id: "c4",
    name: "Performa dan Skalabilitas",
    description: "Kemampuan mendukung kinerja aplikasi dan peningkatan kebutuhan sistem.",
    type: "benefit",
    weight: 15
  },
  {
    id: "c5",
    name: "Kebutuhan Sumber Daya",
    description: "Kebutuhan perangkat keras, memori, konfigurasi, dan lingkungan pengembangan.",
    type: "cost",
    weight: 15
  }
];

export const DEFAULT_ALTERNATIVES: Alternative[] = [
  { id: "a1", code: "A1", name: "Laravel", ecosystem: "PHP" },
  { id: "a2", code: "A2", name: "Django", ecosystem: "Python" },
  { id: "a3", code: "A3", name: "Flask", ecosystem: "Python" },
  { id: "a4", code: "A4", name: "Express.js", ecosystem: "Node.js / JavaScript" },
  { id: "a5", code: "A5", name: "Next.js", ecosystem: "React / JavaScript" },
  { id: "a6", code: "A6", name: "CodeIgniter", ecosystem: "PHP" },
  { id: "a7", code: "A7", name: "Spring Boot", ecosystem: "Java" }
];

export function createDefaultWorkspace(): WorkspaceState {
  const scores: WorkspaceState["scores"] = {};
  DEFAULT_ALTERNATIVES.forEach((alternative) => {
    scores[alternative.id] = {};
    DEFAULT_CRITERIA.forEach((criterion) => {
      scores[alternative.id][criterion.id] = "";
    });
  });

  return {
    criteria: DEFAULT_CRITERIA.map((item) => ({ ...item })),
    alternatives: DEFAULT_ALTERNATIVES.map((item) => ({ ...item })),
    scores,
    lastResult: null,
    requireWeight100: true
  };
}
