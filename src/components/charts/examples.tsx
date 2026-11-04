/**
 * Example charts on Nova UI's chart components. They take their colors from
 * the active theme (Kaveh: orange, navy and their tints), switch with
 * light/dark mode and offer an accessible table view.
 */

"use client";

import { BarChart, chartColors, DonutChart, LineChart } from "@darkalpha/nova-ui";

// Example data
export const chartData = [
  { name: "Jan", value: 400, revenue: 2400 },
  { name: "Feb", value: 300, revenue: 1398 },
  { name: "Mar", value: 200, revenue: 9800 },
  { name: "Apr", value: 278, revenue: 3908 },
  { name: "May", value: 189, revenue: 4800 },
  { name: "Jun", value: 239, revenue: 3800 },
];

export const pieData = [
  { label: "Product A", value: 400 },
  { label: "Product B", value: 300 },
  { label: "Product C", value: 300 },
  { label: "Product D", value: 200 },
];

const series = [
  { key: "value", label: "Value" },
  { key: "revenue", label: "Revenue" },
] as const;

/** Line chart — ideal for trends over time. */
export function LineChartExample() {
  return (
    <LineChart
      label="Value and revenue by month"
      data={chartData}
      index="name"
      series={[...series]}
      curve="monotone"
      height={300}
      tableToggle
    />
  );
}

/** Bar chart — compare categories. */
export function BarChartExample() {
  return (
    <BarChart
      label="Value and revenue by month"
      data={chartData}
      index="name"
      series={[...series]}
      height={300}
      tableToggle
    />
  );
}

/** Donut chart — show proportions. */
export function PieChartExample() {
  return <DonutChart label="Share by product" data={pieData} centerLabel="Total" tableToggle />;
}

/** The theme's chart palette, for custom charts. */
export function useChartTheme() {
  return { colors: chartColors };
}
