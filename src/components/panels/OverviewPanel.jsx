import React from 'react';
import PriceTimeSeriesChart from '../charts/PriceTimeSeriesChart.jsx';
import CorrelationHeatmap from '../charts/CorrelationHeatmap.jsx';

const OverviewPanel = ({ dataBySymbol, correlation }) => {
  return (
    <div className="main-content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Price Evolution (Combined)</div>
            <div className="card-subtitle">
              Close prices of BTC, ETH, BNB, SOL, XRP over time
            </div>
          </div>
        </div>
        <PriceTimeSeriesChart dataBySymbol={dataBySymbol} />
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Correlation Heatmap</div>
              <div className="card-subtitle">
                Pairwise correlation of daily returns across coins
              </div>
            </div>
          </div>
          <CorrelationHeatmap correlation={correlation} />
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Summary</div>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
            This dashboard mirrors the Jupyter analysis:
          </p>
          <ul style={{ fontSize: '0.9rem', color: 'var(--muted)', paddingLeft: '1.2rem' }}>
            <li>Combined time series visualization for all 5 coins</li>
            <li>Correlation structure between BTC, ETH, BNB, SOL, XRP</li>
            <li>Panels for EDA, technical indicators, models and forecasts</li>
            <li>Fully responsive layout built with React + D3</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OverviewPanel;