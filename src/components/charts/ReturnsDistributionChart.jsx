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

const ReturnsDistributionChart = ({ dataBySymbol }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!dataBySymbol) return;

    const container = ref.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 20, bottom: 40, left: 50 };

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const symbols = Object.keys(dataBySymbol);
    const barWidth = (width - margin.left - margin.right) / symbols.length;

    symbols.forEach((symbol, idx) => {
      const series = dataBySymbol[symbol];
      const returns = series
        .map(d => d.dailyReturn)
        .filter(r => r != null && !isNaN(r));

      if (returns.length === 0) return;

      const bins = d3.bin().thresholds(20)(returns);

      const x = d3
        .scaleLinear()
        .domain(d3.extent(returns))
        .range([
          margin.left + idx * barWidth,
          margin.left + (idx + 1) * barWidth - 4,
        ]);

      const y = d3
        .scaleLinear()
        .domain([0, d3.max(bins, d => d.length)])
        .nice()
        .range([height - margin.bottom, margin.top]);

      svg
        .selectAll(`.bar-${symbol}`)
        .data(bins)
        .join('rect')
        .attr('class', `bar-${symbol}`)
        .attr('x', d => x(d.x0))
        .attr('y', d => y(d.length))
        .attr('width', d => Math.max(0, x(d.x1) - x(d.x0) - 1))
        .attr('height', d => y(0) - y(d.length))
        .attr('fill', colors[symbol])
        .attr('opacity', 0.7);

      // Label
      svg
        .append('text')
        .attr('x', margin.left + (idx + 0.5) * barWidth)
        .attr('y', height - 10)
        .attr('text-anchor', 'middle')
        .attr('font-size', 11)
        .attr('fill', colors[symbol])
        .attr('font-weight', 'bold')
        .text(symbol);
    });

    // Y-axis
    const yAxis = d3.axisLeft(
      d3
        .scaleLinear()
        .domain([
          0,
          d3.max(
            symbols.flatMap(s =>
              d3.bin().thresholds(20)(
                dataBySymbol[s]
                  .map(d => d.dailyReturn)
                  .filter(r => r != null && !isNaN(r))
              )
            ),
            d => d.length
          ),
        ])
        .range([height - margin.bottom, margin.top])
    ).ticks(5);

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

export default ReturnsDistributionChart;