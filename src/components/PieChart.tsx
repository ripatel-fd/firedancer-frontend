import { useMemo, useRef, useState } from "react";
import AutoSizer from "react-virtualized-auto-sizer";
import styles from "./pieChart.module.css";

export type PieData = {
  id: string;
  label?: string;
  value: number;
  color: string;
};

export type ComputedDatum<D extends PieData> = {
  id: string;
  label: string;
  value: number;
  color: string;
  data: D;
  arc: {
    startAngle: number;
    endAngle: number;
  };
};

export type PieCenteredMetricProps<D extends PieData> = {
  dataWithArc: readonly ComputedDatum<D>[];
  centerX: number;
  centerY: number;
  innerRadius: number;
  radius: number;
};

interface PieChartProps<D extends PieData> {
  data: D[];
  tooltipFormatter?: (datum: ComputedDatum<D>) => React.ReactNode;
  centeredMetric?: React.FC<PieCenteredMetricProps<D>>;
  innerRadius?: number;
  enableArcLabels?: boolean;
  arcLabelsSkipAngle?: number;
  enableArcLinkLabels?: boolean;
  arcLinkLabelsSkipAngle?: number;
  arcLabelsTextColor?: string;
  arcLabel?: string | ((datum: ComputedDatum<D>) => string);
}

const FULL_CIRCLE = 2 * Math.PI;

function describeArcPath(
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = endAngle - startAngle;
  if (sweep <= 0 || outerR <= 0) return "";

  if (sweep >= FULL_CIRCLE - 1e-6) {
    const outer = `M 0 ${-outerR} A ${outerR} ${outerR} 0 1 1 0 ${outerR} A ${outerR} ${outerR} 0 1 1 0 ${-outerR} Z`;
    if (innerR <= 0) return outer;
    const inner = `M 0 ${-innerR} A ${innerR} ${innerR} 0 1 0 0 ${innerR} A ${innerR} ${innerR} 0 1 0 0 ${-innerR} Z`;
    return `${outer} ${inner}`;
  }

  const largeArc = sweep > Math.PI ? 1 : 0;
  const x0 = outerR * Math.sin(startAngle);
  const y0 = -outerR * Math.cos(startAngle);
  const x1 = outerR * Math.sin(endAngle);
  const y1 = -outerR * Math.cos(endAngle);

  if (innerR <= 0) {
    return `M 0 0 L ${x0} ${y0} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x1} ${y1} Z`;
  }

  const ix1 = innerR * Math.sin(endAngle);
  const iy1 = -innerR * Math.cos(endAngle);
  const ix0 = innerR * Math.sin(startAngle);
  const iy0 = -innerR * Math.cos(startAngle);

  return `M ${x0} ${y0} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x1} ${y1} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix0} ${iy0} Z`;
}

export default function PieChart<D extends PieData>({
  data,
  tooltipFormatter,
  centeredMetric: CenteredMetric,
  innerRadius = 0.7,
  enableArcLabels = false,
  arcLabelsSkipAngle = 0,
  arcLabelsTextColor,
  arcLabel,
}: PieChartProps<D>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<{
    datum: ComputedDatum<D>;
    x: number;
    y: number;
  } | null>(null);

  const dataWithArc = useMemo<ComputedDatum<D>[]>(() => {
    const total = data.reduce((acc, d) => acc + Math.max(0, d.value), 0);
    let currentAngle = 0;
    return data.map((d) => {
      const value = Math.max(0, d.value);
      const startAngle = currentAngle;
      const endAngle =
        total > 0 ? startAngle + (value / total) * FULL_CIRCLE : startAngle;
      currentAngle = endAngle;
      return {
        id: d.id,
        label: d.label ?? d.id,
        value: d.value,
        color: d.color,
        data: d,
        arc: { startAngle, endAngle },
      };
    });
  }, [data]);

  const handleMouseMove = (
    datum: ComputedDatum<D>,
    e: React.MouseEvent<SVGPathElement>,
  ) => {
    if (!tooltipFormatter || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setHovered({
      datum,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <AutoSizer>
      {({ height, width }) => {
        const size = Math.min(height, width);
        if (size <= 0) return null;

        const marginLeft = (width - size) / 2;
        const radius = size / 2;
        const innerR = radius * innerRadius;
        const centerX = radius;
        const centerY = radius;

        return (
          <div
            ref={containerRef}
            className={styles.wrapper}
            style={{ width, height }}
          >
            <svg width={width} height={height} style={{ display: "block" }}>
              <g transform={`translate(${marginLeft}, 0)`}>
                <g transform={`translate(${centerX}, ${centerY})`}>
                  {dataWithArc.map((datum) => {
                    const path = describeArcPath(
                      radius,
                      innerR,
                      datum.arc.startAngle,
                      datum.arc.endAngle,
                    );
                    if (!path) return null;
                    return (
                      <path
                        key={datum.id}
                        d={path}
                        fill={datum.color}
                        onMouseEnter={(e) => handleMouseMove(datum, e)}
                        onMouseMove={(e) => handleMouseMove(datum, e)}
                        onMouseLeave={() => setHovered(null)}
                      />
                    );
                  })}
                  {enableArcLabels &&
                    dataWithArc.map((datum) => {
                      const angleDeg =
                        ((datum.arc.endAngle - datum.arc.startAngle) * 180) /
                        Math.PI;
                      if (angleDeg < arcLabelsSkipAngle) return null;
                      const midAngle =
                        (datum.arc.startAngle + datum.arc.endAngle) / 2;
                      const midR = (innerR + radius) / 2;
                      const lx = midR * Math.sin(midAngle);
                      const ly = -midR * Math.cos(midAngle);
                      const text =
                        typeof arcLabel === "function"
                          ? arcLabel(datum)
                          : arcLabel === "id"
                            ? datum.id
                            : arcLabel === "label"
                              ? datum.label
                              : String(datum.value);
                      return (
                        <text
                          key={datum.id}
                          x={lx}
                          y={ly}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={arcLabelsTextColor}
                          fontSize={11}
                          style={{ pointerEvents: "none" }}
                        >
                          {text}
                        </text>
                      );
                    })}
                </g>
                {CenteredMetric && (
                  <CenteredMetric
                    dataWithArc={dataWithArc}
                    centerX={centerX}
                    centerY={centerY}
                    innerRadius={innerR}
                    radius={radius}
                  />
                )}
              </g>
            </svg>
            {hovered && tooltipFormatter && (
              <div
                className={styles.tooltipPositioner}
                style={{ left: hovered.x, top: hovered.y }}
              >
                <PieTooltip>
                  <span>
                    {hovered.datum.label}:&nbsp;
                    {tooltipFormatter(hovered.datum)}
                  </span>
                </PieTooltip>
              </div>
            )}
          </div>
        );
      }}
    </AutoSizer>
  );
}

export function PieTooltip({ children }: { children: React.ReactNode }) {
  return <div className={styles.tooltip}>{children}</div>;
}

export function PieCenteredMetric({
  centerY,
  children,
  style,
}: {
  centerY: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <text
      y={centerY}
      textAnchor="middle"
      dominantBaseline="central"
      style={style}
    >
      {children}
    </text>
  );
}
