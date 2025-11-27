import * as d3 from 'd3';
import { useEffect, useRef } from 'react';

const colors = {
  BTC: '#F7931A',
  ETH: '#627EEA',
  BNB: '#F3BA2F',
  SOL: '#00FFA3',
  XRP: '#23292F',
  DOGE: '#C2A633',
  HYPE: '#FF42A1',
  LINK: '#2A5ADA',
  TRON: '#FF001A'
};

const ModelAccuracyChart = ({ modelResults }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!modelResults) return;

    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 100, bottom: 60, left: 60 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const symbols = Object.keys(modelResults);
    const models = Object.keys(modelResults[symbols[0]]);

    const x0 = d3
      .scaleBand()
      .domain(symbols)
      .range([margin.left, width - margin.right])
      .padding(0.2);

    const x1 = d3
      .scaleBand()
      .domain(models)
      .range([0, x0.bandwidth()])
      .padding(0.05);

    const y = d3
      .scaleLinear()
      .domain([0, 1])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // Axes
    const xAxis = d3.axisBottom(x0);
    const yAxis = d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%'));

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

    const modelColors = {
      'Decision Tree': '#FF6B6B',
      'Random Forest': '#4ECDC4',
      'Logistic Regression': '#45B7D1',
      'XGBoost': '#FFA07A',
    };

    // Bars
    symbols.forEach(symbol => {
      models.forEach(model => {
        const accuracy = modelResults[symbol][model];
        svg
          .append('rect')
          .attr('x', x0(symbol) + x1(model))
          .attr('y', y(accuracy))
          .attr('width', x1.bandwidth())
          .attr('height', y(0) - y(accuracy))
          .attr('fill', modelColors[model])
          .attr('opacity', 0.8);
      });
    });

    // Legend
    models.forEach((model, i) => {
      const g = svg
        .append('g')
        .attr('transform', `translate(${width - margin.right + 10},${margin.top + i * 20})`);

      g.append('rect')
        .attr('width', 12)
        .attr('height', 12)
        .attr('fill', modelColors[model]);

      g.append('text')
        .attr('x', 18)
        .attr('y', 10)
        .attr('font-size', 10)
        .attr('fill', '#cbd0e8')
        .text(model);
    });

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [modelResults]);

  return <div className="chart-container" ref={ref} />;
};

export default ModelAccuracyChart;