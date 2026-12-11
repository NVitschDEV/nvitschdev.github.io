import { Bar, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from "recharts";

import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { ClimateData } from "@/lib/climate.functions";

type Language = "de" | "en";

type ClimateChartProps = {
  data: ClimateData["months"];
  language: Language;
  temperatureLabel: string;
  precipitationLabel: string;
};

const MONTH_LABELS = {
  de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
} as const;

export default function ClimateChart({
  data,
  language,
  temperatureLabel,
  precipitationLabel,
}: ClimateChartProps) {
  const chartConfig = {
    temperature: { label: temperatureLabel, color: "var(--temperature)" },
    precipitation: { label: precipitationLabel, color: "var(--precipitation)" },
  } satisfies ChartConfig;
  const chartData = data.map((month, index) => ({
    ...month,
    month: MONTH_LABELS[language][index] ?? month.month,
  }));
  const highestRainfall = Math.max(...data.map((month) => month.precipitation), 0);
  const rainfallMaximum = Math.max(100, Math.ceil(highestRainfall / 100) * 100);
  const rainfallTicks = Array.from(
    { length: rainfallMaximum / 100 + 1 },
    (_, index) => index * 100,
  );
  const formatNumber = (value: number) =>
    new Intl.NumberFormat(language === "de" ? "de-DE" : "en-US", {
      maximumFractionDigits: 1,
    }).format(value);

  return (
    <ChartContainer config={chartConfig} className="mx-auto h-[300px] w-full min-w-0 aspect-auto">
      <ComposedChart data={chartData} margin={{ top: 16, right: 0, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
        <YAxis
          yAxisId="rain"
          domain={[0, rainfallMaximum]}
          ticks={rainfallTicks}
          interval={0}
          tickLine={false}
          axisLine={false}
          tick={<RainTick />}
          width={38}
        />
        <YAxis
          yAxisId="temp"
          orientation="right"
          tickLine={false}
          axisLine={false}
          width={24}
          unit="°"
        />
        <Tooltip
          cursor={{ fill: "var(--muted)" }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <div className="rounded-lg border border-border/60 bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
                <p className="mb-1 font-semibold">{label}</p>
                <p className="text-temperature">
                  {temperatureLabel}:{" "}
                  {formatNumber(
                    Number(payload.find((item) => item.dataKey === "temperature")?.value ?? 0),
                  )}{" "}
                  °C
                </p>
                <p className="text-precipitation">
                  {precipitationLabel}:{" "}
                  {formatNumber(
                    Number(payload.find((item) => item.dataKey === "precipitation")?.value ?? 0),
                  )}{" "}
                  mm
                </p>
              </div>
            ) : null
          }
        />
        <Bar
          yAxisId="rain"
          dataKey="precipitation"
          fill="var(--color-precipitation)"
          radius={[5, 5, 0, 0]}
          maxBarSize={32}
        />
        <Line
          yAxisId="temp"
          type="monotone"
          dataKey="temperature"
          stroke="var(--color-temperature)"
          strokeWidth={3}
          dot={{ r: 3, fill: "var(--temperature)", stroke: "var(--card)", strokeWidth: 2 }}
          activeDot={{ r: 5 }}
        />
      </ComposedChart>
    </ChartContainer>
  );
}

function RainTick({
  x = 0,
  y = 0,
  payload = { value: 0 },
}: {
  x?: number;
  y?: number;
  payload?: { value: number };
}) {
  return (
    <text x={x} y={y} textAnchor="end" fontSize={11} className="fill-muted-foreground">
      <tspan x={x} dy="-0.3em">
        {payload.value}
      </tspan>
      <tspan x={x} dy="1.2em" opacity={0.65}>
        mm
      </tspan>
    </text>
  );
}
