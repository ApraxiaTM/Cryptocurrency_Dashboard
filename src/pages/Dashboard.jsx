import React, { useState } from 'react';
import Sidebar from '../components/layout/Sidebar.jsx';
import { useCryptoData } from '../hooks/useCryptoData.js';
import OverviewPanel from '../components/panels/OverviewPanel.jsx';
import EdaPanel from '../components/panels/EdaPanel.jsx';
import TechnicalPanel from '../components/panels/TechnicalPanel.jsx';
import ModelsPanel from '../components/panels/ModelsPanel.jsx';
import ForecastPanel from '../components/panels/ForecastPanel.jsx';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { dataBySymbol, correlation, loading } = useCryptoData();

  const renderContent = () => {
    if (loading || !dataBySymbol) {
      return (
        <div className="main-content">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Loading data...</div>
            </div>
            <p style={{ color: 'var(--muted)' }}>Parsing CSV files and computing indicators.</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return <OverviewPanel dataBySymbol={dataBySymbol} correlation={correlation} />;
      case 'eda':
        return <EdaPanel dataBySymbol={dataBySymbol} />;
      case 'technical':
        return <TechnicalPanel dataBySymbol={dataBySymbol} />;
      case 'models':
        return <ModelsPanel dataBySymbol={dataBySymbol} allCryptoData={dataBySymbol} />;
      case 'forecast':
        return <ForecastPanel dataBySymbol={dataBySymbol} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      {renderContent()}
    </div>
  );
};

export default Dashboard;