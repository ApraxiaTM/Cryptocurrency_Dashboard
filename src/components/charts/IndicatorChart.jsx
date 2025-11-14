import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const IndicatorChart = ({ data, symbol }) => {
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

    const x = d3
      .scaleTime()
      .domain(d3.extent(data, d => d.timestamp))
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleLinear()
      .domain([
        d3.min(data, d => d.low) * 0.95,
        d3.max(data, d => d.high) * 1.05,
      ])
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

    // Close price line
    const line = d3
      .line()
      .x(d => x(d.timestamp))
      .y(d => y(d.close))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#4e9cff')
      .attr('stroke-width', 2)
      .attr('d', line);

    // SMA 7
    const lineSMA7 = d3
      .line()
      .defined(d => d.SMA_7 != null)
      .x(d => x(d.timestamp))
      .y(d => y(d.SMA_7))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#fbbf24')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4 2')
      .attr('d', lineSMA7);

    // SMA 30
    const lineSMA30 = d3
      .line()
      .defined(d => d.SMA_30 != null)
      .x(d => x(d.timestamp))
      .y(d => y(d.SMA_30))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#f87171')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4 2')
      .attr('d', lineSMA30);

    // EMA 14
    const lineEMA14 = d3
      .line()
      .defined(d => d.EMA_14 != null)
      .x(d => x(d.timestamp))
      .y(d => y(d.EMA_14))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#34d399')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '2 2')
      .attr('d', lineEMA14);

    // Legend
    const legend = [
      { label: 'Close', color: '#4e9cff' },
      { label: 'SMA 7', color: '#fbbf24' },
      { label: 'SMA 30', color: '#f87171' },
      { label: 'EMA 14', color: '#34d399' },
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

export default IndicatorChart;