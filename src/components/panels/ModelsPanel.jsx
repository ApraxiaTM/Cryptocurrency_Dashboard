import React from 'react';
import ModelAccuracyChart from '../charts/ModelAccuracyChart.jsx';
import FeatureImportanceChart from '../charts/FeatureImportanceChart.jsx';

// Mock model results (replace with actual data from your Python exports)
const mockModelResults = {
  BTC: {
    'Decision Tree': 0.58,
    'Random Forest': 0.62,
    'Logistic Regression': 0.55,
    'XGBoost': 0.65,
  },
  ETH: {
    'Decision Tree': 0.57,
    'Random Forest': 0.61,
    'Logistic Regression': 0.54,
    'XGBoost': 0.64,
  },
  BNB: {
    'Decision Tree': 0.56,
    'Random Forest': 0.60,
    'Logistic Regression': 0.53,
    'XGBoost': 0.63,
  },
  SOL: {
    'Decision Tree': 0.59,
    'Random Forest': 0.63,
    'Logistic Regression': 0.56,
    'XGBoost': 0.66,
  },
  XRP: {
    'Decision Tree': 0.55,
    'Random Forest': 0.59,
    'Logistic Regression': 0.52,
    'XGBoost': 0.62,
  },
};

const mockFeatureImportance = [
  { feature: 'close', importance: 0.25 },
  { feature: 'volume', importance: 0.18 },
  { feature: 'RSI', importance: 0.15 },
  { feature: 'MACD', importance: 0.12 },
  { feature: 'EMA_14', importance: 0.10 },
  { feature: 'SMA_30', importance: 0.08 },
  { feature: 'volatility', importance: 0.07 },
  { feature: 'daily_return', importance: 0.05 },
];

const ModelsPanel = ({ dataBySymbol }) => {
  return (
    <div className="main-content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Machine Learning Models</div>
            <div className="card-subtitle">
              Performance comparison: Decision Tree, Random Forest, Logistic Regression, XGBoost
            </div>
          </div>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Model Accuracy Comparison</div>
          </div>
          <ModelAccuracyChart modelResults={mockModelResults} />
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Feature Importance (Random Forest)</div>
          </div>
          <FeatureImportanceChart features={mockFeatureImportance} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Model Insights</div>
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>
          <p>
            <strong style={{ color: 'var(--text)' }}>XGBoost</strong> consistently
            outperforms other models with 62-66% accuracy across all cryptocurrencies.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Random Forest</strong> provides
            good feature importance insights and achieves 59-63% accuracy.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Key Features:</strong> Close price,
            volume, and RSI are the most predictive indicators for price direction.
          </p>
          <p style={{ marginTop: '1rem', fontStyle: 'italic' }}>
            Note: These are mock results. Export your Python model metrics to JSON/CSV
            and load them here for real data.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModelsPanel;