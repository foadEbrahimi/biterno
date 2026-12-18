'use client';

import React, { useState, useId, useMemo } from 'react';
import * as d3 from 'd3';

interface D3SparklineProps {
  sparklinePath?: string;
  change24h?: string;
  width?: number;
  height?: number;
  color?: string;
  showArea?: boolean;
  currencyCode?: string;
}

export function parseSparklineData(sparklinePath?: string, change24h: string = '+0.00'): number[] {
  if (sparklinePath) {
    const matches = sparklinePath.match(/[ML]\s*[\d.]+\s+([\d.]+)/g);
    if (matches && matches.length > 0) {
      const nums = matches.map((m) => {
        const parts = m.trim().split(/[\s,]+/);
        return parseFloat(parts[1] || '10');
      });
      return nums.map((y) => Math.max(1, 30 - y));
    }
  }
  const isPos = change24h.startsWith('+');
  return isPos ? [10, 13, 12, 16, 18, 17, 22] : [22, 19, 17, 14, 15, 11, 8];
}

export function D3Sparkline({
  sparklinePath,
  change24h = '+0.00',
  width = 76,
  height = 26,
  color,
  showArea = true,
  currencyCode = 'USD',
}: D3SparklineProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const gradientId = useId();

  const isPos = change24h.startsWith('+');
  const isNeg = change24h.startsWith('-');
  const resolvedColor = color || (isPos ? '#35B879' : isNeg ? '#F06D67' : '#B8E45A');

  const data = useMemo(() => parseSparklineData(sparklinePath, change24h), [sparklinePath, change24h]);

  const padding = 3;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  const minVal = d3.min(data) ?? 0;
  const maxVal = d3.max(data) ?? 1;

  const xScale = useMemo(
    () =>
      d3
        .scaleLinear()
        .domain([0, data.length - 1])
        .range([padding, width - padding]),
    [data.length, width, padding]
  );

  const yScale = useMemo(
    () =>
      d3
        .scaleLinear()
        .domain([minVal === maxVal ? minVal - 1 : minVal, maxVal === maxVal ? maxVal + 1 : maxVal])
        .range([height - padding, padding]),
    [minVal, maxVal, height, padding]
  );

  const lineGenerator = useMemo(
    () =>
      d3
        .line<number>()
        .x((_, i) => xScale(i))
        .y((d) => yScale(d))
        .curve(d3.curveMonotoneX),
    [xScale, yScale]
  );

  const areaGenerator = useMemo(
    () =>
      d3
        .area<number>()
        .x((_, i) => xScale(i))
        .y0(height - padding)
        .y1((d) => yScale(d))
        .curve(d3.curveMonotoneX),
    [xScale, yScale, height, padding]
  );

  const linePath = lineGenerator(data) || '';
  const areaPath = areaGenerator(data) || '';

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const x = e.clientX - rect.left;
    const relX = (x / rect.width) * width;
    const index = Math.round(xScale.invert(relX));
    const clampedIndex = Math.max(0, Math.min(data.length - 1, index));
    setHoverIndex(clampedIndex);
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  const activeValue = hoverIndex !== null ? data[hoverIndex] : data[data.length - 1];

  return (
    <div className="relative group inline-block align-middle">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={`7-day trend chart for ${currencyCode}`}
      >
        <defs>
          <linearGradient id={`spark-grad-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={resolvedColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={resolvedColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {showArea && <path d={areaPath} fill={`url(#spark-grad-${gradientId})`} />}

        <path
          d={linePath}
          fill="none"
          stroke={resolvedColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {hoverIndex !== null && (
          <>
            <line
              x1={xScale(hoverIndex)}
              y1={padding}
              x2={xScale(hoverIndex)}
              y2={height - padding}
              stroke={resolvedColor}
              strokeWidth="1"
              strokeDasharray="2 2"
              opacity="0.8"
            />
            <circle
              cx={xScale(hoverIndex)}
              cy={yScale(data[hoverIndex])}
              r="3"
              fill="#111416"
              stroke={resolvedColor}
              strokeWidth="2"
            />
          </>
        )}
      </svg>

      {/* Tooltip on hover */}
      {hoverIndex !== null && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded bg-brand-elevated border border-brand-border px-1.5 py-0.5 text-[10px] font-mono text-brand-text shadow-xl pointer-events-none">
          Day {hoverIndex + 1}: <span className="text-brand-lime font-bold">{Math.round(activeValue * 100) / 100}</span>
        </div>
      )}
    </div>
  );
}
