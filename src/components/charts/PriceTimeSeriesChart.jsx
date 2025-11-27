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

const PriceTimeSeriesChart = ({ dataBySymbol }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!dataBySymbol) return;
    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const allData = Object.values(dataBySymbol).flat();
    const x = d3
      .scaleTime()
      .domain(d3.extent(allData, d => d.timestamp))
      .range([40, width - 20]);

    const y = d3
      .scaleLinear()
      .domain([
        d3.min(allData, d => d.close) * 0.9,
        d3.max(allData, d => d.close) * 1.1,
      ])
      .nice()
      .range([height - 30, 20]);

    const xAxis = d3.axisBottom(x).ticks(5);
    const yAxis = d3.axisLeft(y).ticks(5);

    svg
      .append('g')
      .attr('transform', `translate(0,${height - 30})`)
      .attr('class', 'axis')
      .call(xAxis);

    svg
      .append('g')
      .attr('transform', `translate(40,0)`)
      .attr('class', 'axis')
      .call(yAxis);

    const line = d3
      .line()
      .x(d => x(d.timestamp))
      .y(d => y(d.close))
      .curve(d3.curveMonotoneX);

    Object.entries(dataBySymbol).forEach(([symbol, series]) => {
      svg
        .append('path')
        .datum(series)
        .attr('fill', 'none')
        .attr('stroke', colors[symbol] || '#fff')
        .attr('stroke-width', 1.8)
        .attr('d', line);

      const last = series[series.length - 1];
      svg
        .append('text')
        .attr('x', x(last.timestamp) + 4)
        .attr('y', y(last.close))
        .attr('fill', colors[symbol] || '#fff')
        .attr('font-size', 10)
        .attr('alignment-baseline', 'middle')
        .text(symbol);
    });

    return () => {
      d3.select(container).selectAll('*').remove();
    };
  }, [dataBySymbol]);

  return <div className="chart-container" ref={ref} />;
};

export default PriceTimeSeriesChart;