import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const MacdChart = ({ data, symbol }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!data) return;

    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 60, bottom: 40, left: 60 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const filtered = data.filter(d => d.MACD != null && d.MACD_signal != null);

    const x = d3
      .scaleTime()
      .domain(d3.extent(filtered, d => d.timestamp))
      .range([margin.left, width - margin.right]);

    const macdValues = filtered.map(d => d.MACD);
    const signalValues = filtered.map(d => d.MACD_signal);
    const allValues = [...macdValues, ...signalValues];

    const y = d3
      .scaleLinear()
      .domain([d3.min(allValues) * 1.2, d3.max(allValues) * 1.2])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // Axes
    const xAxis = d3.axisBottom(x).ticks(6);
    const yAxis = d3.axisLeft(y).ticks(6);

    svg
      .append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(xAxis)
      .attr('color', '#a0a4b8');

    svg
      .append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(yAxis)
      .attr('color', '#a0a4b8');

    // Zero line
    svg
      .append('line')
      .attr('x1', margin.left)
      .attr('x2', width - margin.right)
      .attr('y1', y(0))
      .attr('y2', y(0))
      .attr('stroke', '#6b7280')
      .attr('stroke-width', 1);

    // MACD line
    const macdLine = d3
      .line()
      .x(d => x(d.timestamp))
      .y(d => y(d.MACD))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(filtered)
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('d', macdLine);

    // Signal line
    const signalLine = d3
      .line()
      .x(d => x(d.timestamp))
      .y(d => y(d.MACD_signal))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(filtered)
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2)
      .attr('d', signalLine);

    // Histogram (MACD - Signal)
    filtered.forEach(d => {
      const hist = d.MACD - d.MACD_signal;
      const barColor = hist > 0 ? '#34d399' : '#f87171';
      svg
        .append('rect')
        .attr('x', x(d.timestamp) - 1)
        .attr('y', hist > 0 ? y(hist) : y(0))
        .attr('width', 2)
        .attr('height', Math.abs(y(hist) - y(0)))
        .attr('fill', barColor)
        .attr('opacity', 0.6);
    });

    // Legend
    const legend = [
      { label: 'MACD', color: '#3b82f6' },
      { label: 'Signal', color: '#ef4444' },
      { label: 'Histogram', color: '#34d399' },
    ];

    legend.forEach((item, i) => {
      const g = svg
        .append('g')
        .attr('transform', `translate(${width - margin.right + 10},${margin.top + i * 20})`);

      g.append('line')
        .attr('x1', 0)
        .attr('x2', 20)
        .attr('y1', 0)
        .attr('y2', 0)
        .attr('stroke', item.color)
        .attr('stroke-width', 2);

      g.append('text')
        .attr('x', 25)
        .attr('y', 4)
        .attr('font-size', 10)
        .attr('fill', '#cbd0e8')
        .text(item.label);
    });

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [data, symbol]);

  return <div className="chart-container" ref={ref} />;
};

export default MacdChart;