import React from 'react';
import * as d3 from 'd3';

const StatsSummaryTable = ({ dataBySymbol }) => {
  if (!dataBySymbol) return null;

  const symbols = Object.keys(dataBySymbol);
  const stats = symbols.map(symbol => {
    const series = dataBySymbol[symbol];
    const closes = series.map(d => d.close);
    const returns = series.map(d => d.dailyReturn).filter(r => r != null);

    return {
      symbol,
      avgPrice: d3.mean(closes),
      minPrice: d3.min(closes),
      maxPrice: d3.max(closes),
      avgReturn: d3.mean(returns),
      stdReturn: d3.deviation(returns),
    };
  });

  return (
    <div style={{ overflowX: 'auto', fontSize: '0.85rem' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            <th style={{ padding: '0.5rem', textAlign: 'left' }}>Crypto</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Avg Price</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Min</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Max</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Avg Return (%)</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Std Dev (%)</th>
          </tr>
        </thead>
        <tbody>
          {stats.map(s => (
            <tr key={s.symbol} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '0.5rem', fontWeight: 'bold' }}>{s.symbol}</td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                ${s.avgPrice.toFixed(2)}
              </td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                ${s.minPrice.toFixed(2)}
              </td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                ${s.maxPrice.toFixed(2)}
              </td>
              <td
                style={{
                  padding: '0.5rem',
                  textAlign: 'right',
                  color: s.avgReturn > 0 ? '#4ade80' : '#f87171',
                }}
              >
                {s.avgReturn.toFixed(3)}%
              </td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                {s.stdReturn.toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StatsSummaryTable;