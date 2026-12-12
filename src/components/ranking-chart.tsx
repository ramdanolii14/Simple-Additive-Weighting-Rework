"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export interface RankingChartItem {
  id: string;
  name: string;
  rank: number;
  score: number;
}

const BAR_COLORS = [
  "#18181b",
  "#3f3f46",
  "#52525b",
  "#71717a",
  "#8b8b94",
  "#a1a1aa",
  "#d4d4d8"
];

export function RankingChart({ items }: { items: RankingChartItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const maxScore = Math.max(...items.map((item) => item.score), 0);
  const active = items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  return (
    <div className="ranking-chart-layout">
      <div className="ranking-chart">
        <ResponsiveContainer width="100%" height={Math.max(270, items.length * 48)}>
          <BarChart
            data={items}
            layout="vertical"
            margin={{ top: 8, right: 26, bottom: 8, left: 8 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              horizontal={false}
              stroke="#e4e4e7"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              domain={[0, maxScore > 0 ? maxScore * 1.12 : 1]}
              hide
            />
            <YAxis
              type="category"
              dataKey="name"
              width={128}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#52525b", fontSize: 10 }}
            />
            <Tooltip
              cursor={{ fill: "#f4f4f5" }}
              formatter={(value) => [
                Number(value).toFixed(6),
                "Nilai preferensi"
              ]}
              contentStyle={{
                border: "1px solid #e4e4e7",
                borderRadius: "8px",
                fontSize: "11px",
                boxShadow: "0 8px 24px rgba(24,24,27,.08)"
              }}
              labelStyle={{ color: "#18181b", fontWeight: 700 }}
            />
            <Bar
              dataKey="score"
              name="Nilai preferensi"
              radius={[0, 6, 6, 0]}
              maxBarSize={24}
              isAnimationActive
              animationDuration={900}
              animationEasing="ease-out"
              onClick={(_, index) => {
                const id = items[index]?.id;
                if (id) setSelectedId((current) => current === id ? null : id);
              }}
            >
              {items.map((item, index) => (
                <Cell
                  key={item.id}
                  fill={BAR_COLORS[index % BAR_COLORS.length]}
                  cursor="pointer"
                  opacity={selectedId && selectedId !== item.id ? 0.45 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="ranking-chart-readout" aria-live="polite">
        <span>{active ? `PERINGKAT ${active.rank}` : "NILAI PREFERENSI"}</span>
        <strong>{active ? active.name : "Pilih alternatif"}</strong>
        <b>{active ? active.score.toFixed(6) : " "}</b>
        <small>
          {active && maxScore > 0
            ? `${((active.score / maxScore) * 100).toFixed(2)}% dari skor tertinggi`
            : "Pilih bar untuk melihat detail alternatif."}
        </small>
        {selectedId ? (
          <button
            className="chart-clear-selection"
            onClick={() => setSelectedId(null)}
          >
            Hapus pilihan
          </button>
        ) : null}
      </div>
    </div>
  );
}
