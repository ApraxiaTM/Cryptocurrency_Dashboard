import { useState } from 'react';
import ForecastChart from '../charts/ForecastChart.jsx';
import PredictionSummaryTable from '../charts/PredictionSummaryTable.jsx';

// Mock forecast data (replace with actual predictions from Python)
const mockForecasts = {
  BTC: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 100000 + Math.random() * 5000 - 2500,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 102000 - i * 100 + Math.random() * 1000,
    })),
  },
  ETH: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 3400 + Math.random() * 200 - 100,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 3450 - i * 5 + Math.random() * 50,
    })),
  },
  BNB: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 950 + Math.random() * 50 - 25,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 960 + i * 2 + Math.random() * 20,
    })),
  },
  SOL: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 155 + Math.random() * 10 - 5,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 158 + i * 0.5 + Math.random() * 5,
    })),
  },
  XRP: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 2.4 + Math.random() * 0.2 - 0.1,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 2.45 + i * 0.01 + Math.random() * 0.05,
    })),
  },
  DOGE: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 0.12 + Math.random() * 0.02 - 0.01,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 0.125 + i * 0.001 - Math.random() * 0.005,
    })),
  },
  HYPE: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 0.85 + Math.random() * 0.1 - 0.05,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 0.88 + i * 0.005 + Math.random() * 0.02,
    })),
  },
  LINK: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 18 + Math.random() * 2 - 1,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 18.5 + i * 0.1 - Math.random() * 0.5,
    })),
  },
  TRON: {
    historical: Array.from({ length: 60 }, (_, i) => ({
      day: -60 + i,
      price: 0.08 + Math.random() * 0.01 - 0.005,
    })),
    predicted: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      price: 0.082 + i * 0.0005 - Math.random() * 0.002,
    })),
  },
};

const ForecastPanel = ({ dataBySymbol }) => {
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');

  const symbols = dataBySymbol ? Object.keys(dataBySymbol) : [];

  return (
    <div className="main-content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">30-Day Price Forecast</div>
            <div className="card-subtitle">
              Predictions based on XGBoost model and historical patterns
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
          <div className="card-title">
            {selectedCrypto} - Historical vs Predicted Prices
          </div>
        </div>
        <ForecastChart
          forecast={mockForecasts[selectedCrypto]}
          symbol={selectedCrypto}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Prediction Summary (All Cryptocurrencies)</div>
        </div>
        <PredictionSummaryTable
          forecasts={mockForecasts}
          dataBySymbol={dataBySymbol}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Forecast Insights</div>
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>
          <p>
            <strong style={{ color: 'var(--text)' }}>Methodology:</strong> Predictions
            are generated using XGBoost trained on historical price, volume, and technical
            indicators (SMA, EMA, MACD, RSI).
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Confidence:</strong> Short-term
            predictions (1-7 days) are more reliable. Longer-term forecasts have higher
            uncertainty.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Limitations:</strong> Models cannot
            predict black swan events, regulatory changes, or major market sentiment shifts.
          </p>
          <p style={{ marginTop: '1rem', fontStyle: 'italic' }}>
            ⚠️ This is for educational purposes only. Not financial advice.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForecastPanel;