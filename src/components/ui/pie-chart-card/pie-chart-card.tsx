"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CardBase } from "@/components/ui/card-base/card-base";

export const PIE_COLORS = [
  "#0f766e",
  "#ea580c",
  "#1d4ed8",
  "#db2777",
  "#4d7c0f",
  "#7c3aed",
  "#0891b2",
  "#b91c1c",
  "#57534e",
];

type PieSlice = { name: string; value: number };

type PieChartCardProps = {
  title: string;
  data: PieSlice[];
  emptyMessage: string;
};

const colorOf = (index: number) => PIE_COLORS[index % PIE_COLORS.length];

const formatCurrency = (value: number) =>
  `R$ ${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatShare = (share: number) =>
  share.toLocaleString("pt-BR", { style: "percent", maximumFractionDigits: 1 });

export const PieChartCard = ({ title, data, emptyMessage }: PieChartCardProps) => {
  const total = data.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <CardBase size="xl" colorSchema="light" className="w-full">
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>

        {data.length === 0 ? (
          <p className="text-sm text-gray-600 text-center py-8">{emptyMessage}</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  dataKey="value"
                  isAnimationActive={false}
                  labelLine={false}
                  label={({ x, y, textAnchor, index }) => (
                    <text
                      x={x}
                      y={y}
                      textAnchor={textAnchor}
                      dominantBaseline="central"
                      fill="#1f2937"
                      fontSize={14}
                      fontWeight="bold"
                    >
                      {(index ?? 0) + 1}
                    </text>
                  )}
                >
                  {data.map((slice, index) => (
                    <Cell key={slice.name} fill={colorOf(index)} />
                  ))}
                </Pie>
                <Tooltip
                  itemStyle={{ color: "#1f2937" }}
                  formatter={(value: number) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>

            <ol
              aria-label={title}
              className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-gray-800"
            >
              {data.map((slice, index) => (
                <li key={slice.name} className="flex items-center gap-1.5">
                  <strong>{index + 1}</strong>
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-sm"
                    style={{ backgroundColor: colorOf(index) }}
                  />
                  {slice.name} {formatShare(slice.value / total)}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </CardBase>
  );
};
