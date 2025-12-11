import React, { useState } from 'react';
import IndicatorChart from '../charts/IndicatorChart.jsx';
import MacdChart from '../charts/MacdChart.jsx';
import RsiChart from '../charts/RsiChart.jsx';

const TechnicalPanel = ({ dataBySymbol }) => {
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');

  const symbols = dataBySymbol ? Object.keys(dataBySymbol) : [];

  return (
    <div className="main-content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Technical Indicators</div>
            <div className="card-subtitle">
              SMA, EMA, MACD, and momentum analysis
            </div>
          </div>
          <select
            value={selectedCrypto}
            onChange={e => setSelectedCrypto(e.target.value)}
            style={{
              background: 'var(--bg)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              padding: '0.4rem 0.6rem',
              borderRadius: '0.375rem',
              fontSize: '0.9rem',
            }}
          >
            {symbols.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Price with Moving Averages (SMA & EMA)</div>
        </div>
        <IndicatorChart
          data={dataBySymbol[selectedCrypto]}
          symbol={selectedCrypto}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">MACD (Moving Average Convergence Divergence)</div>
        </div>
        <MacdChart
          data={dataBySymbol[selectedCrypto]}
          symbol={selectedCrypto}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">RSI (14-Day Relative Strength Index)</div>
        </div>
        <RsiChart
          data={dataBySymbol[selectedCrypto]}
          symbol={selectedCrypto}
        />
      </div>

    </div>
  );
};

export default TechnicalPanel;