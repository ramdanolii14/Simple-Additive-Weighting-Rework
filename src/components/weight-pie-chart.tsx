"use client";

import { useMemo, useState } from "react";

export interface PieChartItem {
  id: string;
  label: string;
  weight: number;
}

const COLORS = ["#18181b", "#3f3f46", "#52525b", "#71717a", "#8b8b94", "#a1a1aa", "#d4d4d8", "#e4e4e7"];

function getSlicePath(startAngle: number, endAngle: number) {
  const radius = 100;
  const center = 120;
  const toPoint = (angle: number) => {
    const radians = (angle * Math.PI) / 180;
    return {
      x: center + radius * Math.cos(radians),
      y: center + radius * Math.sin(radians)
    };
  };
  const start = toPoint(startAngle);
  const end = toPoint(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return `M ${center} ${center} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

export function WeightPieChart({ items }: { items: PieChartItem[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const hasInvalidWeight = items.some((item) => !Number.isFinite(item.weight) || item.weight < 0);
  const isValid = items.length > 0 && total > 0 && !hasInvalidWeight;

  const slices = useMemo(() => {
    if (!isValid) return [];
    let angle = -90;
    return items
      .map((item, index) => {
        const percentage = (item.weight / total) * 100;
        const startAngle = angle;
        angle += (percentage / 100) * 360;
        return {
          ...item,
          percentage,
          startAngle,
          endAngle: angle,
          color: COLORS[index % COLORS.length]
        };
      })
      .filter((item) => item.weight > 0);
  }, [items, total, isValid]);

  const active = slices.find((item) => item.id === (hoveredId ?? selectedId)) ?? null;

  function toggleSelected(id: string) {
    setSelectedId((current) => current === id ? null : id);
  }

  return (
    <div className="weight-chart-layout">
      <div className="pie-chart-wrap">
        {isValid ? (
          <svg className="weight-pie-chart" viewBox="0 0 240 240" role="group" aria-label="Diagram pie distribusi bobot kriteria">
            {slices.length === 1 ? (
              <circle
                key={slices[0].id}
                cx="120"
                cy="120"
                r="100"
                fill={slices[0].color}
                stroke="#ffffff"
                strokeWidth="2"
                className={active?.id === slices[0].id ? "pie-slice pie-slice-active" : "pie-slice"}
                onMouseEnter={() => setHoveredId(slices[0].id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => toggleSelected(slices[0].id)}
                tabIndex={0}
                role="button"
                aria-label={`${slices[0].label}: ${slices[0].percentage.toFixed(2)} persen`}
                onFocus={() => setHoveredId(slices[0].id)}
                onBlur={() => setHoveredId(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") toggleSelected(slices[0].id);
                }}
              />
            ) : slices.map((slice, index) => (
              <path
                key={`${slice.id}-${slice.percentage.toFixed(4)}`}
                d={getSlicePath(slice.startAngle, slice.endAngle)}
                fill={slice.color}
                stroke="#ffffff"
                strokeWidth="2"
                className={`pie-slice${active?.id === slice.id ? " pie-slice-active" : ""}`}
                style={{ animationDelay: `${index * 65}ms` }}
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => toggleSelected(slice.id)}
                onFocus={() => setHoveredId(slice.id)}
                onBlur={() => setHoveredId(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") toggleSelected(slice.id);
                }}
                tabIndex={0}
                role="button"
                aria-label={`${slice.label}: ${slice.percentage.toFixed(2)} persen`}
              />
            ))}
          </svg>
        ) : (
          <div className="pie-empty">
            <strong>Belum ada distribusi</strong>
            <span>{hasInvalidWeight ? "Periksa bobot yang bernilai negatif atau tidak valid." : "Masukkan bobot lebih dari nol untuk melihat diagram."}</span>
          </div>
        )}
      </div>

      <div className="pie-details">
        <div className="pie-readout" aria-live="polite">
          <span>{active ? active.label : "Total bobot"}</span>
          <strong>{active ? `${active.percentage.toFixed(2)}%` : isValid ? "100.00%" : "0.00%"}</strong>
          <small>{active ? `Nilai bobot: ${active.weight.toLocaleString("id-ID", { maximumFractionDigits: 4 })}` : isValid ? `${total.toLocaleString("id-ID", { maximumFractionDigits: 4 })} poin bobot` : "Distribusi akan muncul setelah bobot diisi"}</small>
        </div>
        <div className="pie-legend">
          {items.map((item, index) => {
            const percentage = isValid ? (item.weight / total) * 100 : 0;
            const activeItem = (hoveredId ?? selectedId) === item.id;
            return (
              <button
                key={item.id}
                className={`pie-legend-item${activeItem ? " is-active" : ""}`}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => toggleSelected(item.id)}
                aria-pressed={selectedId === item.id}
              >
                <span className="pie-legend-dot" style={{ background: COLORS[index % COLORS.length] }} />
                <span className="pie-legend-label"><strong>{item.label}</strong><small>C{index + 1}</small></span>
                <strong className="pie-legend-value">{percentage.toFixed(2)}%</strong>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
