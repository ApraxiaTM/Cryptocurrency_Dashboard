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

const ForecastChart = ({ forecast, symbol }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!forecast) return;

    const { historical, predicted } = forecast;

    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 60, bottom: 40, left: 60 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const allData = [...historical, ...predicted];

    const x = d3
      .scaleLinear()
      .domain(d3.extent(allData, d => d.day))
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleLinear()
      .domain([
        d3.min(allData, d => d.price) * 0.98,
        d3.max(allData, d => d.price) * 1.02,
      ])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // Axes
    const xAxis = d3.axisBottom(x).ticks(8);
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

    // Today line
    svg
      .append('line')
      .attr('x1', x(0))
      .attr('x2', x(0))
      .attr('y1', margin.top)
      .attr('y2', height - margin.bottom)
      .attr('stroke', '#34d399')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4 2');

    svg
      .append('text')
      .attr('x', x(0) + 5)
      .attr('y', margin.top + 15)
      .attr('font-size', 11)
      .attr('fill', '#34d399')
      .attr('font-weight', 'bold')
      .text('Today');

    // Historical line
    const historicalLine = d3
      .line()
      .x(d => x(d.day))
      .y(d => y(d.price))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(historical)
      .attr('fill', 'none')
      .attr('stroke', colors[symbol] || '#4e9cff')
      .attr('stroke-width', 2)
      .attr('d', historicalLine);

    // Predicted line
    const predictedLine = d3
      .line()
      .x(d => x(d.day))
      .y(d => y(d.price))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(predicted)
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5 3')
      .attr('d', predictedLine);

    // Predicted points
    svg
      .selectAll('.pred-point')
      .data(predicted)
      .join('circle')
      .attr('class', 'pred-point')
      .attr('cx', d => x(d.day))
      .attr('cy', d => y(d.price))
      .attr('r', 2)
      .attr('fill', '#ef4444');

    // Legend
    const legend = [
      { label: 'Historical', color: colors[symbol] || '#4e9cff', dash: false },
      { label: 'Predicted', color: '#ef4444', dash: true },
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
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', item.dash ? '5 3' : '0');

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
  }, [forecast, symbol]);

  return <div className="chart-container" ref={ref} />;
};

export default ForecastChart;