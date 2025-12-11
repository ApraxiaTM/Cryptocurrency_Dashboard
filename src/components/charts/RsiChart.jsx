import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const RsiChart = ({ data, symbol }) => {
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

    // Compute 14-period RSI from closes
    const closes = data.map((d) => Number(d.close));
    const timestamps = data.map((d) => d.timestamp);

    const period = 14;
    let rsis = new Array(closes.length).fill(null);

    let avgGain = 0;
    let avgLoss = 0;

    for (let i = 1; i < closes.length; i++) {
      const change = closes[i] - closes[i - 1];
      const gain = Math.max(change, 0);
      const loss = Math.max(-change, 0);

      if (i <= period) {
        avgGain += gain;
        avgLoss += loss;
        if (i === period) {
          avgGain /= period;
          avgLoss /= period;
          const rs = avgLoss === 0 ? Infinity : avgGain / avgLoss;
          rsis[i] = 100 - 100 / (1 + rs);
        }
      } else {
        avgGain = (avgGain * (period - 1) + gain) / period;
        avgLoss = (avgLoss * (period - 1) + loss) / period;
        const rs = avgLoss === 0 ? Infinity : avgGain / avgLoss;
        rsis[i] = 100 - 100 / (1 + rs);
      }
    }

    const combined = data.map((d, i) => ({
      timestamp: timestamps[i],
      rsi: rsis[i],
    }));

    const filtered = combined.filter((d) => d.rsi != null && !isNaN(d.rsi));
    if (filtered.length === 0) return;

    const x = d3
      .scaleTime()
      .domain(d3.extent(filtered, (d) => d.timestamp))
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleLinear()
      .domain([0, 100])
      .range([height - margin.bottom, margin.top]);

    const xAxis = d3.axisBottom(x).ticks(6);
    const yAxis = d3.axisLeft(y).ticks(5);

    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(xAxis)
      .selectAll('text')
      .style('fill', '#9ca3af')
      .style('font-size', '10px');

    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(yAxis)
      .selectAll('text')
      .style('fill', '#9ca3af')
      .style('font-size', '10px');

    svg
      .append('text')
      .attr('x', margin.left)
      .attr('y', margin.top - 8)
      .attr('fill', '#cbd0e8')
      .attr('font-size', 11)
      .text(`RSI (14-day) – ${symbol}`);

    // 30 / 70 reference lines
    [30, 70].forEach((level) => {
      svg
        .append('line')
        .attr('x1', margin.left)
        .attr('x2', width - margin.right)
        .attr('y1', y(level))
        .attr('y2', y(level))
        .attr('stroke', '#4b5563')
        .attr('stroke-dasharray', '4 2')
        .attr('stroke-width', 1);
    });

    const line = d3
      .line()
      .x((d) => x(d.timestamp))
      .y((d) => y(d.rsi))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(filtered)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('d', line);

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [data, symbol]);

  return <div className="chart-container" ref={ref} />;
};

export default RsiChart;
