import React from 'react';

const PredictionSummaryTable = ({ forecasts, dataBySymbol }) => {
  if (!forecasts || !dataBySymbol) return null;

  const symbols = Object.keys(forecasts);

  const summary = symbols.map(symbol => {
    const series = dataBySymbol[symbol];
    const currentPrice = series[series.length - 1].close;
    const predictedPrice = forecasts[symbol].predicted[29].price; // 30th day
    const change = predictedPrice - currentPrice;
    const changePct = (change / currentPrice) * 100;

    return {
      symbol,
      currentPrice,
      predictedPrice,
      change,
      changePct,
      trend: changePct > 0 ? '📈 Bullish' : '📉 Bearish',
    };
  });

  return (
    <div style={{ overflowX: 'auto', fontSize: '0.85rem' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            <th style={{ padding: '0.5rem', textAlign: 'left' }}>Crypto</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Current Price</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Predicted (30d)</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Change</th>
            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Change (%)</th>
            <th style={{ padding: '0.5rem', textAlign: 'center' }}>Trend</th>
          </tr>
        </thead>
        <tbody>
          {summary.map(s => (
            <tr key={s.symbol} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '0.5rem', fontWeight: 'bold' }}>{s.symbol}</td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                ${s.currentPrice.toFixed(2)}
              </td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                ${s.predictedPrice.toFixed(2)}
              </td>
              <td
                style={{
                  padding: '0.5rem',
                  textAlign: 'right',
                  color: s.change > 0 ? '#4ade80' : '#f87171',
                }}
              >
                ${s.change.toFixed(2)}
              </td>
              <td
                style={{
                  padding: '0.5rem',
                  textAlign: 'right',
                  color: s.changePct > 0 ? '#4ade80' : '#f87171',
                  fontWeight: 'bold',
                }}
              >
                {s.changePct > 0 ? '+' : ''}
                {s.changePct.toFixed(2)}%
              </td>
              <td style={{ padding: '0.5rem', textAlign: 'center' }}>{s.trend}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PredictionSummaryTable;