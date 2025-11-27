
const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'eda', label: 'EDA' },
  { id: 'technical', label: 'Technical Indicators' },
  { id: 'models', label: 'Models' },
  { id: 'forecast', label: 'Forecast' },
];

const Sidebar = ({ activeTab, onTabChange }) => {
  return (
    <aside className="sidebar">
      <h1>Crypto Analytics</h1>
      <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '1rem' }}>
        BTC · ETH · BNB · SOL · XRP . DOGE . HYPE . LINK . TRON
      </p>
      <nav>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={
              'sidebar-button' +
              (activeTab === tab.id ? ' active' : '')
            }
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;