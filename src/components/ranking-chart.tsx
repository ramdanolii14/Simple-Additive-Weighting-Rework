"use client";

import { useState } from "react";

export interface RankingChartItem {
  id: string;
  name: string;
  rank: number;
  score: number;
}

const BAR_COLORS = ["#18181b", "#3f3f46", "#52525b", "#71717a", "#8b8b94", "#a1a1aa", "#d4d4d8"];

export function RankingChart({ items }: { items: RankingChartItem[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const maxScore = Math.max(...items.map((item) => item.score), 0);
  const active = items.find((item) => item.id === (hoveredId ?? selectedId)) ?? items[0] ?? null;

  return (
    <div className="ranking-chart-layout">
      <div className="ranking-chart" role="group" aria-label="Grafik batang nilai preferensi setiap alternatif">
        {items.map((item, index) => {
          const percentage = maxScore > 0 ? (item.score / maxScore) * 100 : 0;
          const isActive = active?.id === item.id;
          return (
            <button
              key={item.id}
              className={`ranking-chart-row${isActive ? " is-active" : ""}`}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => setSelectedId((current) => current === item.id ? null : item.id)}
              aria-pressed={selectedId === item.id}
              aria-label={`Peringkat ${item.rank}, ${item.name}, nilai preferensi ${item.score.toFixed(6)}`}
            >
              <span className="ranking-chart-rank">{String(item.rank).padStart(2, "0")}</span>
              <span className="ranking-chart-main">
                <span className="ranking-chart-name">{item.name}</span>
                <span className="ranking-bar-track">
                  <span
                    className="ranking-bar-fill"
                    style={{
                      width: `${percentage}%`,
                      background: BAR_COLORS[index % BAR_COLORS.length],
                      transitionDelay: `${index * 45}ms`
                    }}
                  />
                </span>
              </span>
              <strong className="ranking-chart-score">{item.score.toFixed(6)}</strong>
            </button>
          );
        })}
      </div>
      <div className="ranking-chart-readout" aria-live="polite">
        <span>{active ? `PERINGKAT ${active.rank}` : "NILAI PREFERENSI"}</span>
        <strong>{active ? active.name : "Pilih alternatif"}</strong>
        <b>{active ? active.score.toFixed(6) : " "}</b>
        <small>{active && maxScore > 0 ? `${((active.score / maxScore) * 100).toFixed(2)}% dari skor tertinggi` : "Arahkan kursor atau pilih bar untuk detail."}</small>
      </div>
    </div>
  );
}
