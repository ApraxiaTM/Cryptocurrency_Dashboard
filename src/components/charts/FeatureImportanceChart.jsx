import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const FeatureImportanceChart = ({ features }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!features) return;

    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 20, bottom: 40, left: 100 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const sorted = [...features].sort((a, b) => b.importance - a.importance);

    const x = d3
      .scaleLinear()
      .domain([0, d3.max(sorted, d => d.importance)])
      .nice()
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleBand()
      .domain(sorted.map(d => d.feature))
      .range([margin.top, height - margin.bottom])
      .padding(0.2);

    // Axes
    const xAxis = d3.axisBottom(x).ticks(5);
    const yAxis = d3.axisLeft(y);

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

    // Bars
    svg
      .selectAll('.bar')
      .data(sorted)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', margin.left)
      .attr('y', d => y(d.feature))
      .attr('width', d => x(d.importance) - margin.left)
      .attr('height', y.bandwidth())
      .attr('fill', '#4e9cff')
      .attr('opacity', 0.8);

    // Value labels
    svg
      .selectAll('.label')
      .data(sorted)
      .join('text')
      .attr('class', 'label')
      .attr('x', d => x(d.importance) + 5)
      .attr('y', d => y(d.feature) + y.bandwidth() / 2)
      .attr('alignment-baseline', 'middle')
      .attr('font-size', 10)
      .attr('fill', '#f5f7ff')
      .text(d => d.importance.toFixed(2));

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [features]);

  return <div className="chart-container" ref={ref} />;
};

export default FeatureImportanceChart;