import React from 'react';
import ModelComparisonChart from '../charts/ModelComparisonChart';
import PricePredictionChart from '../charts/PricePredictionChart';

// Technical indicator calculations based on your CSV data
const calculateTechnicalIndicators = (data) => {
  if (!data || data.length === 0) return [];
  
  return data.map((item, index) => {
    try {
      const close = parseFloat(item.close);
      const high = parseFloat(item.high);
      const low = parseFloat(item.low);
      const volume = parseFloat(item.volume);
      
      if (isNaN(close) || isNaN(high) || isNaN(low) || isNaN(volume)) {
        return { ...item, technicals: null };
      }
      
      // Simple moving averages
      const sma7 = index >= 6 ? 
        data.slice(index - 6, index + 1).reduce((sum, d) => {
          const price = parseFloat(d.close);
          return isNaN(price) ? sum : sum + price;
        }, 0) / 7 : close;
      
      const sma30 = index >= 29 ? 
        data.slice(index - 29, index + 1).reduce((sum, d) => {
          const price = parseFloat(d.close);
          return isNaN(price) ? sum : sum + price;
        }, 0) / 30 : close;
      
      // RSI calculation (simplified)
      let gains = 0;
      let losses = 0;
      const period = 14;
      
      if (index >= period) {
        let validPeriods = 0;
        for (let i = index - period + 1; i <= index; i++) {
          const currentClose = parseFloat(data[i].close);
          const prevClose = parseFloat(data[i-1].close);
          
          if (!isNaN(currentClose) && !isNaN(prevClose)) {
            const change = currentClose - prevClose;
            if (change > 0) gains += change;
            else losses -= change;
            validPeriods++;
          }
        }
        
        if (validPeriods > 0) {
          gains /= validPeriods;
          losses /= validPeriods;
        }
      }
      
      const rsi = losses === 0 ? 100 : gains === 0 ? 0 : 100 - (100 / (1 + gains / losses));
      
      // Volatility (standard deviation of last 20 closes)
      let volatility = 0;
      if (index >= 19) {
        const closes = data.slice(index - 19, index + 1)
          .map(d => parseFloat(d.close))
          .filter(close => !isNaN(close));
        
        if (closes.length > 0) {
          const mean = closes.reduce((sum, c) => sum + c, 0) / closes.length;
          const squaredDiffs = closes.map(c => Math.pow(c - mean, 2));
          volatility = Math.sqrt(squaredDiffs.reduce((sum, sd) => sum + sd, 0) / closes.length);
        }
      }
      
      // Daily return
      let dailyReturn = 0;
      if (index > 0) {
        const prevClose = parseFloat(data[index-1].close);
        if (!isNaN(prevClose) && prevClose !== 0) {
          dailyReturn = (close - prevClose) / prevClose;
        }
      }
      
      return {
        ...item,
        technicals: {
          sma7: isNaN(sma7) ? close : sma7,
          sma30: isNaN(sma30) ? close : sma30,
          rsi: isNaN(rsi) ? 50 : Math.min(100, Math.max(0, rsi)),
          volatility: isNaN(volatility) ? 0 : volatility,
          dailyReturn: isNaN(dailyReturn) ? 0 : dailyReturn,
          volume: volume
        }
      };
    } catch (error) {
      console.warn('Error calculating technical indicators:', error);
      return { ...item, technicals: null };
    }
  });
};

// Deterministic rule-based predictions (no randomness)
const generatePredictions = (dataWithTechnicals) => {
  return dataWithTechnicals.map((item, index) => {
    // warm-up period
    if (index < 30) return { ...item, predicted: null };

    try {
      const { technicals } = item;
      const currentPrice = parseFloat(item.close);

      if (
        !technicals ||
        typeof technicals.rsi !== 'number' ||
        isNaN(technicals.rsi) ||
        isNaN(currentPrice)
      ) {
        return { ...item, predicted: null };
      }

      let prediction = currentPrice;

      // RSI + daily-return rules
      if (technicals.rsi < 30 && technicals.dailyReturn < -0.02) {
        // oversold → small rebound
        prediction = currentPrice * 1.03;
      } else if (technicals.rsi > 70 && technicals.dailyReturn > 0.02) {
        // overbought → small pullback
        prediction = currentPrice * 0.97;
      } else {
        // trend-following on SMA(7) vs SMA(30)
        const isUpTrend =
          typeof technicals.sma7 === 'number' &&
          typeof technicals.sma30 === 'number' &&
          technicals.sma7 > technicals.sma30;

        const drift = isUpTrend ? 0.004 : -0.004; // ±0.4%
        prediction = currentPrice * (1 + drift);
      }

      return {
        ...item,
        // keep predictions reasonable
        predicted: Math.max(prediction, currentPrice * 0.9),
      };
    } catch (error) {
      console.warn('Error generating prediction:', error);
      return { ...item, predicted: null };
    }
  });
};

// helper to compute accuracy / precision / recall / f1
const computeClassificationMetrics = (tp, fp, fn, tn) => {
  const total = tp + fp + fn + tn;
  if (total === 0) {
    return { accuracy: 0, precision: 0, recall: 0, f1: 0 };
  }

  const accuracy = (tp + tn) / total;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 =
    precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  return { accuracy, precision, recall, f1 };
};

// Calculate model performance metrics from real predictions
const calculateModelMetrics = (dataWithPredictions) => {
  const predictions = dataWithPredictions.filter(
    (d) => d.predicted != null && !isNaN(d.predicted)
  );
  if (predictions.length < 2) return [];

  try {
    // 1) Price direction: did we get up/down correctly?
    let tpDir = 0,
      fpDir = 0,
      tnDir = 0,
      fnDir = 0;

    for (let i = 1; i < predictions.length; i++) {
      const curr = predictions[i];
      const prev = predictions[i - 1];

      const currentPrice = parseFloat(curr.close);
      const prevPrice = parseFloat(prev.close);
      const currentPred = curr.predicted;
      const prevPred = prev.predicted;

      if (
        [currentPrice, prevPrice, currentPred, prevPred].some(
          (v) => v == null || isNaN(v)
        )
      ) {
        continue;
      }

      const actualUp = currentPrice > prevPrice;
      const predictedUp = currentPred > prevPred;

      if (predictedUp && actualUp) tpDir++;
      else if (predictedUp && !actualUp) fpDir++;
      else if (!predictedUp && !actualUp) tnDir++;
      else if (!predictedUp && actualUp) fnDir++;
    }

    const dir = computeClassificationMetrics(tpDir, fpDir, fnDir, tnDir);

    // 2) Price level: within 2% of actual
    let within2 = 0;
    let totalPriceCases = 0;
    predictions.forEach((d) => {
      const actual = parseFloat(d.close);
      const predicted = d.predicted;
      if (isNaN(actual) || isNaN(predicted) || actual === 0) return;
      const error = Math.abs(predicted - actual) / actual;
      totalPriceCases++;
      if (error <= 0.02) within2++;
    });

    const priceAccuracy =
      totalPriceCases === 0 ? 0 : within2 / totalPriceCases;

    // For this simple “within 2%” metric we treat accuracy = precision = recall = f1
    const priceMetrics = {
      accuracy: priceAccuracy,
      precision: priceAccuracy,
      recall: priceAccuracy,
      f1: priceAccuracy,
    };

    // 3) Technical analysis signal: SMA(7) > SMA(30) vs actual move
    let tpTa = 0,
      fpTa = 0,
      tnTa = 0,
      fnTa = 0;

    for (let i = 1; i < dataWithPredictions.length; i++) {
      const curr = dataWithPredictions[i];
      const prev = dataWithPredictions[i - 1];

      const tech = curr.technicals;
      if (!tech || tech.sma7 == null || tech.sma30 == null) continue;

      const currentPrice = parseFloat(curr.close);
      const prevPrice = parseFloat(prev.close);
      if (isNaN(currentPrice) || isNaN(prevPrice)) continue;

      const bullishSignal = tech.sma7 > tech.sma30;
      const actualUp = currentPrice > prevPrice;

      if (bullishSignal && actualUp) tpTa++;
      else if (bullishSignal && !actualUp) fpTa++;
      else if (!bullishSignal && !actualUp) tnTa++;
      else if (!bullishSignal && actualUp) fnTa++;
    }

    const tech = computeClassificationMetrics(tpTa, fpTa, fnTa, tnTa);

    // pack everything in the structure expected by ModelComparisonChart
    return [
      { model: 'Price Direction', metric: 'accuracy', value: dir.accuracy },
      { model: 'Price Direction', metric: 'precision', value: dir.precision },
      { model: 'Price Direction', metric: 'recall', value: dir.recall },
      { model: 'Price Direction', metric: 'f1', value: dir.f1 },

      { model: 'Price Prediction', metric: 'accuracy', value: priceMetrics.accuracy },
      { model: 'Price Prediction', metric: 'precision', value: priceMetrics.precision },
      { model: 'Price Prediction', metric: 'recall', value: priceMetrics.recall },
      { model: 'Price Prediction', metric: 'f1', value: priceMetrics.f1 },

      { model: 'Technical Analysis', metric: 'accuracy', value: tech.accuracy },
      { model: 'Technical Analysis', metric: 'precision', value: tech.precision },
      { model: 'Technical Analysis', metric: 'recall', value: tech.recall },
      { model: 'Technical Analysis', metric: 'f1', value: tech.f1 },
    ];
  } catch (error) {
    console.warn('Error calculating model metrics:', error);
    return [];
  }
};


const ModelsPanel = ({ dataBySymbol, allCryptoData }) => {
  const [selectedSymbol, setSelectedSymbol] = React.useState('BTC');
  
  // Get current symbol data
  const currentData = dataBySymbol?.[selectedSymbol] || [];
  
  // Calculate technical indicators
  const dataWithTechnicals = React.useMemo(() => 
    calculateTechnicalIndicators(currentData), [currentData]);
  
  // Generate predictions
  const dataWithPredictions = React.useMemo(() => 
    generatePredictions(dataWithTechnicals), [dataWithTechnicals]);
  
  // Calculate model metrics
  const modelMetrics = React.useMemo(() => 
    calculateModelMetrics(dataWithPredictions), [dataWithPredictions]);
  
  // Get recent data for display (last 60 days) with valid data
  const recentData = React.useMemo(() => {
    const allData = dataWithPredictions.slice(-60);
    return allData.filter(d => d && d.close && !isNaN(parseFloat(d.close)) && d.timeClose);
  }, [dataWithPredictions]);

  const predictionData = React.useMemo(() => 
    recentData.filter(d => d.predicted != null && !isNaN(d.predicted)), 
    [recentData]
  );

  // Get latest technical indicators for display
  const latestTechnicals = React.useMemo(() => {
    if (dataWithTechnicals.length === 0) return null;
    const latest = dataWithTechnicals[dataWithTechnicals.length - 1];
    return latest?.technicals || null;
  }, [dataWithTechnicals]);

    // All-time high close price for the selected symbol
  const allTimeHigh = React.useMemo(() => {
    if (!currentData || currentData.length === 0) return null;
    let max = null;
    currentData.forEach((d) => {
      const c = parseFloat(d.close);
      if (!isNaN(c)) {
        if (max === null || c > max) max = c;
      }
    });
    return max;
  }, [currentData]);

  return (
    <div className="main-content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Machine Learning Models - Real Data Analysis</div>
            <div className="card-subtitle">
              Price prediction and model performance based on historical data
            </div>
          </div>
          <select 
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="symbol-select"
            style={{
              padding: '8px 12px',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              backgroundColor: 'var(--card-bg)',
              color: 'var(--text)'
            }}
          >
            <option value="BTC">Bitcoin (BTC)</option>
            <option value="ETH">Ethereum (ETH)</option>
            <option value="BNB">Binance (BNB)</option>
            <option value="XRP">Ripple (XRP)</option>
            <option value="SOL">Solana (SOL)</option>
            <option value="DOGE">Dogecoin (DOGE)</option>
            <option value="HYPE">Hyperliquid (HYPE)</option>
            <option value="LINK">Chainlink (LINK)</option>
            <option value="TRON">Tron (TRON)</option>
            {/* Add other symbols when available */}
          </select>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Price Prediction vs Actual</div>
            <div className="card-subtitle">
              {selectedSymbol === 'BTC' 
                ? 'Last 60 days with ML predictions' 
                : 'Last 60 days with ML predictions (vs BTC)'
              }
            </div>
          </div>
          <div style={{ width: '100%', overflow: 'auto' }}>
            <PricePredictionChart 
              actualData={recentData}
              predictedData={predictionData}
              btcData={allCryptoData?.BTC}
              currentSymbol={selectedSymbol}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Model Performance Metrics</div>
            <div className="card-subtitle">Accuracy, Precision, Recall, F1-Score</div>
          </div>
          {modelMetrics.length > 0 ? (
            <ModelComparisonChart modelMetrics={modelMetrics} />
          ) : (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '300px',
              color: 'var(--muted)',
              fontSize: '0.9rem'
            }}>
              No model metrics available
            </div>
          )}
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Technical Indicators</div>
          </div>
          <div style={{ padding: '1rem' }}>
            {latestTechnicals ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div className="metric-card">
                  <div className="metric-value">
                    {latestTechnicals.rsi?.toFixed(1) || 'N/A'}
                  </div>
                  <div className="metric-label">Current RSI</div>
                  <div style={{ 
                    fontSize: '0.7rem', 
                    color: latestTechnicals.rsi < 30 ? '#10b981' : latestTechnicals.rsi > 70 ? '#ef4444' : '#f59e0b'
                  }}>
                    {latestTechnicals.rsi < 30 ? 'Oversold' : latestTechnicals.rsi > 70 ? 'Overbought' : 'Neutral'}
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">
                    {latestTechnicals.volatility?.toFixed(0) || 'N/A'}
                  </div>
                  <div className="metric-label">Volatility</div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">
                    {(latestTechnicals.dailyReturn * 100)?.toFixed(2) + '%' || 'N/A'}
                  </div>
                  <div className="metric-label">Daily Return</div>
                  <div style={{ 
                    fontSize: '0.7rem', 
                    color: latestTechnicals.dailyReturn > 0 ? '#10b981' : '#ef4444'
                  }}>
                    {latestTechnicals.dailyReturn > 0 ? '↑ Bullish' : '↓ Bearish'}
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">
                    {currentData.length}
                  </div>
                  <div className="metric-label">Data Points</div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">
                    {allTimeHigh != null ? `$${allTimeHigh.toFixed(2)}` : 'N/A'}
                  </div>
                  <div className="metric-label">All-Time High (Close)</div>
                </div>

              </div>
            ) : (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100px',
                color: 'var(--muted)',
                fontSize: '0.9rem'
              }}>
                No technical indicators available
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Prediction Accuracy</div>
          </div>
          <div style={{ padding: '1rem' }}>
            {modelMetrics.filter(m => m.model === 'Price Direction').length > 0 ? (
              modelMetrics.filter(m => m.model === 'Price Direction').map(metric => (
                <div key={metric.metric} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.5rem 0',
                  borderBottom: '1px solid var(--border)'
                }}>
                  <span style={{ textTransform: 'capitalize' }}>{metric.metric}:</span>
                  <span style={{ 
                    fontWeight: 'bold',
                    color: metric.value > 0.6 ? '#10b981' : metric.value > 0.5 ? '#f59e0b' : '#ef4444'
                  }}>
                    {(metric.value * 100).toFixed(1)}%
                  </span>
                </div>
              ))
            ) : (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100px',
                color: 'var(--muted)',
                fontSize: '0.9rem'
              }}>
                No prediction metrics available
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Model Insights & Next Steps</div>
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6, padding: '1rem' }}>
          <p>
            <strong style={{ color: 'var(--text)' }}>Current Analysis:</strong> Using {currentData.length} data points from your {selectedSymbol} historical data with calculated technical indicators (RSI, Moving Averages, Volatility).
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Prediction Method:</strong> Rule-based predictions using technical indicators. 
            Replace with actual machine learning models for improved accuracy.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Data Quality:</strong> {recentData.length} valid data points for visualization.
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Next Steps:</strong>
          </p>
          <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>Integrate Python ML models (Scikit-learn, XGBoost, TensorFlow)</li>
            <li>Add more technical indicators and feature engineering</li>
            <li>Implement proper train/test split and cross-validation</li>
            <li>Add multiple cryptocurrency support</li>
            <li>Include real-time model retraining</li>
            <li>Add confidence intervals to predictions</li>
          </ul>
          
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: '6px'
          }}>
            <strong style={{ color: 'var(--text)' }}>Technical Implementation Notes:</strong>
            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li>RSI Range: 0-100 (Oversold: &lt;30, Overbought: &gt;70)</li>
              <li>Moving Averages: 7-day and 30-day simple moving averages</li>
              <li>Volatility: Standard deviation of last 20 closing prices</li>
              <li>Predictions: Rule-based RSI + trend strategy (no randomness)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelsPanel;