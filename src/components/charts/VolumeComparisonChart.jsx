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

const VolumeComparisonChart = ({ dataBySymbol }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!dataBySymbol) return;

    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 20, bottom: 50, left: 70 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const symbols = Object.keys(dataBySymbol);
    const avgVolumes = symbols.map(symbol => {
      const series = dataBySymbol[symbol];
      const avg = d3.mean(series, d => d.volume);
      return { symbol, avg };
    });

    const x = d3
      .scaleBand()
      .domain(symbols)
      .range([margin.left, width - margin.right])
      .padding(0.3);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(avgVolumes, d => d.avg)])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // Bars
    svg
      .selectAll('.bar')
      .data(avgVolumes)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.symbol))
      .attr('y', d => y(d.avg))
      .attr('width', x.bandwidth())
      .attr('height', d => y(0) - y(d.avg))
      .attr('fill', d => colors[d.symbol])
      .attr('opacity', 0.8);

    // Value labels
    svg
      .selectAll('.label')
      .data(avgVolumes)
      .join('text')
      .attr('class', 'label')
      .attr('x', d => x(d.symbol) + x.bandwidth() / 2)
      .attr('y', d => y(d.avg) - 5)
      .attr('text-anchor', 'middle')
      .attr('font-size', 10)
      .attr('fill', '#f5f7ff')
      .attr('font-weight', 'bold')
      .text(d => `$${(d.avg / 1e9).toFixed(2)}B`);

    // Axes
    const xAxis = d3.axisBottom(x);
    const yAxis = d3.axisLeft(y).ticks(5).tickFormat(d => `$${(d / 1e9).toFixed(1)}B`);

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

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [dataBySymbol]);

  return <div className="chart-container" ref={ref} />;
};

export default VolumeComparisonChart;