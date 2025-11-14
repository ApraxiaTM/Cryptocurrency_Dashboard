import React from 'react';
import ReturnsDistributionChart from '../charts/ReturnsDistributionChart.jsx';
import VolumeComparisonChart from '../charts/VolumeComparisonChart.jsx';
import PriceDistributionChart from '../charts/PriceDistributionChart.jsx';
import StatsSummaryTable from '../charts/StatsSummaryTable.jsx';

const EdaPanel = ({ dataBySymbol }) => {
  return (
    <div className="main-content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Exploratory Data Analysis</div>
            <div className="card-subtitle">
              Statistical summaries, distributions, and volume analysis
            </div>
          </div>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Price Distribution (Histograms)</div>
          </div>
          <PriceDistributionChart dataBySymbol={dataBySymbol} />
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Daily Returns Distribution</div>
          </div>
          <ReturnsDistributionChart dataBySymbol={dataBySymbol} />
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Average Trading Volume</div>
          </div>
          <VolumeComparisonChart dataBySymbol={dataBySymbol} />
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Statistical Summary</div>
          </div>
          <StatsSummaryTable dataBySymbol={dataBySymbol} />
        </div>
      </div>
    </div>
  );
};

export default EdaPanel;