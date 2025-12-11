import { useMemo, useState } from 'react';
import ForecastChart from '../charts/ForecastChart.jsx';
import PredictionSummaryTable from '../charts/PredictionSummaryTable.jsx';

// Build simple 30-day forecasts from historical close prices
const buildForecastsFromData = (dataBySymbol) => {
  if (!dataBySymbol) return {};

  const forecasts = {};
  const historyWindow = 60; // days shown on the left
  const horizon = 30;       // forecast horizon

  Object.entries(dataBySymbol).forEach(([symbol, series]) => {
    if (!Array.isArray(series) || series.length < 2) return;

    const closes = series
      .map((d) => Number(d.close))
      .filter((v) => !isNaN(v));

    if (closes.length < 2) return;

    // Historical: last `historyWindow` closes, end at day 0 ("today")
    const recentCloses = closes.slice(-historyWindow);
    const historical = recentCloses.map((price, idx) => ({
      day: idx - (recentCloses.length - 1), // e.g. -59 … 0
      price,
    }));

    // Average daily return over full history
    const returns = [];
    for (let i = 1; i < closes.length; i++) {
      const prev = closes[i - 1];
      const curr = closes[i];
      if (!isNaN(prev) && prev !== 0 && !isNaN(curr)) {
        returns.push((curr - prev) / prev);
      }
    }
    const avgReturn =
      returns.length > 0
        ? returns.reduce((sum, r) => sum + r, 0) / returns.length
        : 0;

    // Simple geometric drift model (no randomness)
    let lastPrice = closes[closes.length - 1];
    const predicted = [];
    for (let step = 1; step <= horizon; step++) {
      lastPrice = lastPrice * (1 + avgReturn);
      predicted.push({ day: step, price: lastPrice });
    }

    forecasts[symbol] = { historical, predicted };
  });

  return forecasts;
};

const ForecastPanel = ({ dataBySymbol }) => {
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');

  const forecasts = useMemo(
    () => buildForecastsFromData(dataBySymbol),
    [dataBySymbol]
  );

  const symbols = Object.keys(forecasts);
  const activeSymbol = symbols.includes(selectedCrypto)
    ? selectedCrypto
    : symbols[0] || null;

  if (!dataBySymbol || !activeSymbol) {
    return (
      <div className="main-content">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">30-Day Price Forecast</div>
              <div className="card-subtitle">
                Predictions based on historical patterns (simple drift model, no random
                numbers)
              </div>
            </div>
          </div>
          <div className="card-body">
            No data available for forecasting.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      {/* Header card with dropdown on the right – old UI style */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">30-Day Price Forecast</div>
            <div className="card-subtitle">
              Predictions based on historical patterns (simple drift model, no random
              numbers)
            </div>
          </div>
          <select
            value={activeSymbol}
            onChange={(e) => setSelectedCrypto(e.target.value)}
            style={{
              background: 'var(--bg)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              padding: '0.4rem 0.6rem',
              borderRadius: '0.375rem',
              fontSize: '0.9rem',
            }}
          >
            {symbols.map((s) => (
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
            {activeSymbol} - Historical vs Predicted Prices
          </div>
        </div>
        <ForecastChart forecast={forecasts[activeSymbol]} symbol={activeSymbol} />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Prediction Summary (All Cryptocurrencies)</div>
        </div>
        <PredictionSummaryTable forecasts={forecasts} dataBySymbol={dataBySymbol} />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Forecast Insights</div>
        </div>
        <div
          style={{
            fontSize: '0.9rem',
            color: 'var(--muted)',
            lineHeight: 1.6,
          }}
        >
          <p>
            The forecast uses a simple time-series style model: it estimates the average
            daily return of each cryptocurrency and projects the next 30 days using this
            drift. This is intentionally lightweight and runs fully in the browser.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Interpretation:</strong> The
            predicted curve shows a smoothed continuation of recent price behavior rather
            than aggressive trend changes. If recent returns are slightly positive, the
            model will drift upward; if negative, it will drift downward.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Limitations:</strong> This model
            does not know about news, regulations, black swan events, or order-book
            dynamics. It is only a historical pattern extrapolation, not a trading signal.
          </p>
          {/* <p style={{ marginTop: '1rem', fontStyle: 'italic' }}>
            ⚠️ Educational demo only – not financial advice.
          </p> */}
        </div>
      </div>
    </div>
  );
};

export default ForecastPanel;
