"use client";

import { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";

export interface PieChartItem {
  id: string;
  label: string;
  weight: number;
}

const COLORS = [
  "#18181b",
  "#3f3f46",
  "#52525b",
  "#71717a",
  "#8b8b94",
  "#a1a1aa",
  "#d4d4d8",
  "#e4e4e7"
];

export function WeightPieChart({ items }: { items: PieChartItem[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const hasInvalidWeight = items.some((item) => !Number.isFinite(item.weight) || item.weight < 0);
  const isValid = items.length > 0 && total > 0 && !hasInvalidWeight;

  const chartData = useMemo(
    () => items
      .map((item, index) => ({
        ...item,
        value: item.weight,
        color: COLORS[index % COLORS.length]
      }))
      .filter((item) => item.weight > 0),
    [items]
  );

  const active = items.find((item) => item.id === (hoveredId ?? selectedId)) ?? null;
  const activePercentage = active && total > 0 ? (active.weight / total) * 100 : null;

  return (
    <div className="weight-chart-layout">
      <div className="pie-chart-wrap">
        {isValid ? (
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={67}
                outerRadius={108}
                paddingAngle={2}
                stroke="#ffffff"
                strokeWidth={2}
                isAnimationActive
                animationDuration={850}
                animationEasing="ease-out"
                onMouseEnter={(_, index) => setHoveredId(chartData[index]?.id ?? null)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={(_, index) => {
                  const id = chartData[index]?.id;
                  if (id) setSelectedId((current) => current === id ? null : id);
                }}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.id}
                    fill={item.color}
                    cursor="pointer"
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => {
                  const weight = Number(value);
                  const percentage = total > 0 ? (weight / total) * 100 : 0;
                  return [
                    `${weight.toLocaleString("id-ID", { maximumFractionDigits: 4 })} (${percentage.toFixed(2)}%)`,
                    "Bobot"
                  ];
                }}
                contentStyle={{
                  border: "1px solid #e4e4e7",
                  borderRadius: "8px",
                  fontSize: "11px",
                  boxShadow: "0 8px 24px rgba(24,24,27,.08)"
                }}
                labelStyle={{ color: "#18181b", fontWeight: 700 }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="pie-empty">
            <strong>Belum ada distribusi</strong>
            <span>
              {hasInvalidWeight
                ? "Periksa bobot yang bernilai negatif atau tidak valid."
                : "Masukkan bobot lebih dari nol untuk melihat diagram."}
            </span>
          </div>
        )}
      </div>

      <div className="pie-details">
        <div className="pie-readout" aria-live="polite">
          <span>{active ? active.label : "Total bobot"}</span>
          <strong>
            {activePercentage !== null
              ? `${activePercentage.toFixed(2)}%`
              : isValid
                ? "100.00%"
                : "0.00%"}
          </strong>
          <small>
            {active
              ? `Nilai bobot: ${active.weight.toLocaleString("id-ID", { maximumFractionDigits: 4 })}`
              : isValid
                ? `${total.toLocaleString("id-ID", { maximumFractionDigits: 4 })} poin bobot`
                : "Distribusi akan muncul setelah bobot diisi"}
          </small>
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
                onClick={() => setSelectedId((current) => current === item.id ? null : item.id)}
                aria-pressed={selectedId === item.id}
              >
                <span
                  className="pie-legend-dot"
                  style={{ background: COLORS[index % COLORS.length] }}
                />
                <span className="pie-legend-label">
                  <strong>{item.label}</strong>
                  <small>C{index + 1}</small>
                </span>
                <strong className="pie-legend-value">{percentage.toFixed(2)}%</strong>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
