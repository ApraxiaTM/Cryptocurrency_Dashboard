import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

// Local color palette (match your other charts as closely as possible)
const colors = {
  BTC: '#f59e0b',
  ETH: '#3b82f6',
  BNB: '#22c55e',
  SOL: '#10b981',
  XRP: '#e5e7eb',
  DOGE: '#f97316',
  HYPE: '#ec4899',
  LINK: '#6366f1',
  TRON: '#ef4444',
};

const PriceTimeSeriesChart = ({ dataBySymbol }) => {
  const chartRef = useRef(null);

  useEffect(() => {
    const container = chartRef.current;
    if (!container || !dataBySymbol) return;

    // Remove old svg on re-render
    d3.select(container).selectAll('*').remove();

    // ---- FILTER OUT BTC ONLY IN THIS COMBINED VIEW ----
    const entries = Object.entries(dataBySymbol || {}).filter(
      ([symbol]) => symbol !== 'BTC'
    );

    if (entries.length === 0) return;

    const allData = entries.flatMap(([, series]) => series);
    if (!allData.length) return;

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 360;
    const margin = { top: 24, right: 80, bottom: 40, left: 70 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    // Scales
    const x = d3
      .scaleTime()
      .domain(d3.extent(allData, (d) => d.timestamp))
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleLinear()
      .domain([
        d3.min(allData, (d) => d.close),
        d3.max(allData, (d) => d.close),
      ])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // Axes
    const xAxis = d3.axisBottom(x).ticks(6);
    const yAxis = d3.axisLeft(y).ticks(6);

    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(xAxis)
      .selectAll('text')
      .style('fill', '#9ca3af')
      .style('font-size', 10);

    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(yAxis)
      .selectAll('text')
      .style('fill', '#9ca3af')
      .style('font-size', 10);

    // Axis labels
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 8)
      .attr('text-anchor', 'middle')
      .attr('fill', '#9ca3af')
      .attr('font-size', 11)
      .text('Date');

    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(height / 2))
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#9ca3af')
      .attr('font-size', 11)
      .text('Close Price (USD)');

    // Line generator
    const line = d3
      .line()
      .x((d) => x(d.timestamp))
      .y((d) => y(d.close))
      .curve(d3.curveMonotoneX);

    // Draw one line per symbol (excluding BTC)
    entries.forEach(([symbol, series]) => {
      if (!series || !series.length) return;

      svg
        .append('path')
        .datum(series)
        .attr('fill', 'none')
        .attr('stroke', colors[symbol] || '#ffffff')
        .attr('stroke-width', 1.8)
        .attr('d', line);

      // Label at last point
      const last = series[series.length - 1];
      if (!last) return;

      svg
        .append('text')
        .attr('x', x(last.timestamp) + 4)
        .attr('y', y(last.close))
        .attr('fill', colors[symbol] || '#ffffff')
        .attr('font-size', 10)
        .attr('alignment-baseline', 'middle')
        .text(symbol);
    });

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [dataBySymbol]);

  return <div className="chart-container" ref={chartRef} />;
};

export default PriceTimeSeriesChart;
