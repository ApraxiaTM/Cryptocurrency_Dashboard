import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const CorrelationHeatmap = ({ correlation }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!correlation) return;

    const { symbols, matrix } = correlation;
    const container = ref.current;
    const size = Math.min(container.clientWidth, container.clientHeight);
    const cellSize = size / (symbols.length + 2);

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', size)
      .attr('height', size);

    const color = d3
      .scaleSequential()
      .domain([-1, 1])
      .interpolator(d3.interpolateRdYlGn);

    symbols.forEach((s1, i) => {
      symbols.forEach((s2, j) => {
        const value = matrix[s1][s2];
        svg
          .append('rect')
          .attr('x', (j + 1) * cellSize)
          .attr('y', (i + 1) * cellSize)
          .attr('width', cellSize)
          .attr('height', cellSize)
          .attr('fill', color(value))
          .attr('stroke', '#1e2335')
          .attr('stroke-width', 0.5);

        svg
          .append('text')
          .attr('x', (j + 1.5) * cellSize)
          .attr('y', (i + 1.5) * cellSize)
          .attr('text-anchor', 'middle')
          .attr('alignment-baseline', 'middle')
          .attr('font-size', 10)
          .attr('fill', '#fafafa')
          .text(value.toFixed(2));
      });
    });

    // Axis labels
    symbols.forEach((s, i) => {
      // top
      svg
        .append('text')
        .attr('x', (i + 1.5) * cellSize)
        .attr('y', cellSize * 0.7)
        .attr('text-anchor', 'middle')
        .attr('alignment-baseline', 'middle')
        .attr('font-size', 10)
        .attr('fill', '#cbd0e8')
        .text(s);

      // left
      svg
        .append('text')
        .attr('x', cellSize * 0.7)
        .attr('y', (i + 1.5) * cellSize)
        .attr('text-anchor', 'middle')
        .attr('alignment-baseline', 'middle')
        .attr('font-size', 10)
        .attr('fill', '#cbd0e8')
        .text(s);
    });

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [correlation]);

  return <div className="chart-container" ref={ref} />;
};

export default CorrelationHeatmap;