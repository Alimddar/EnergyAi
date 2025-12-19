import React, { useState, useEffect, useCallback } from 'react';
import { 
  dashboardApi, 
  alertsApi, 
  zonesApi, 
  equipmentApi, 
  analyticsApi, 
  predictionsApi, 
  reportsApi, 
  settingsApi,
  aiApi,
  downloadApi 
} from './api';

const EnergyAppPages = () => {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check API connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        await dashboardApi.getStats();
        setIsApiConnected(true);
        setApiError(null);
      } catch (error) {
        setIsApiConnected(false);
        setApiError('Backend not connected. Start the FastAPI server on port 8000.');
      }
    };
    checkConnection();
  }, []);

  const isMobile = windowWidth <= 768;
  const isTablet = windowWidth <= 1024;
  const isSmallDesktop = windowWidth <= 1200;

  const pages = [
    { id: 'sitemap', label: 'Site Map', icon: '🗺️' },
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'alerts', label: 'Alerts', icon: '🚨' },
    { id: 'zones', label: 'Zone Map', icon: '🏭' },
    { id: 'equipment', label: 'Equipment', icon: '⚙️' },
    { id: 'predictions', label: 'Predictions', icon: '🔮' },
    { id: 'reports', label: 'Reports', icon: '📄' },
    { id: 'settings', label: 'Settings', icon: '⚡' },
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    setMobileNavOpen(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#08080c',
      fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      color: '#e0e0e0'
    }}>
      {/* Mobile Navigation Overlay */}
      {mobileNavOpen && (
        <div className="mobile-nav-overlay">
          <button 
            className="mobile-nav-close"
            onClick={() => setMobileNavOpen(false)}
          >
            ✕
          </button>
          <div className="mobile-nav-content">
            {pages.map(page => (
              <button
                key={page.id}
                onClick={() => handleNavClick(page.id)}
                style={{
                  padding: '16px 20px',
                  background: activePage === page.id ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.03)',
                  border: activePage === page.id ? '1px solid rgba(0,255,136,0.3)' : '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '12px',
                  color: activePage === page.id ? '#00ff88' : '#ccc',
                  fontSize: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  textAlign: 'left'
                }}
              >
                <span style={{ fontSize: '20px' }}>{page.icon}</span>
                <span>{page.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Navigation */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '12px 16px' : '12px 32px',
        background: 'rgba(255,255,255,0.02)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(20px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            background: 'linear-gradient(135deg, #00ff88, #00aa55)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            boxShadow: '0 4px 20px rgba(0,255,136,0.3)',
            animation: 'glow 3s infinite'
          }}>⚡</div>
          <span style={{ fontWeight: '700', fontSize: isMobile ? '16px' : '18px', letterSpacing: '-0.5px' }}>EnergyAI</span>
          {!isMobile && (
            <span style={{
              padding: '4px 10px',
              background: 'rgba(0,255,136,0.15)',
              borderRadius: '100px',
              fontSize: '10px',
              color: '#00ff88',
              fontWeight: '600'
            }}>INTERFACE GUIDE</span>
          )}
        </div>
        
        {/* Desktop Navigation */}
        {!isSmallDesktop ? (
          <div className="desktop-nav" style={{ display: 'flex', gap: '4px' }}>
            {pages.map(page => (
              <button
                key={page.id}
                onClick={() => setActivePage(page.id)}
                style={{
                  padding: '8px 14px',
                  background: activePage === page.id ? 'rgba(0,255,136,0.15)' : 'transparent',
                  border: activePage === page.id ? '1px solid rgba(0,255,136,0.3)' : '1px solid transparent',
                  borderRadius: '8px',
                  color: activePage === page.id ? '#00ff88' : '#888',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s'
                }}
              >
                <span>{page.icon}</span>
                <span>{page.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <button 
            className="hamburger-btn"
            onClick={() => setMobileNavOpen(true)}
            style={{
              display: 'flex',
              width: '44px',
              height: '44px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px'
            }}
          >
            <span style={{ width: '20px', height: '2px', background: '#fff', borderRadius: '1px' }}></span>
            <span style={{ width: '20px', height: '2px', background: '#fff', borderRadius: '1px' }}></span>
            <span style={{ width: '20px', height: '2px', background: '#fff', borderRadius: '1px' }}></span>
          </button>
        )}
      </nav>

      {/* API Status Banner */}
      {apiError && (
        <div style={{
          padding: '12px 24px',
          background: 'rgba(255,71,87,0.15)',
          borderBottom: '1px solid rgba(255,71,87,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px'
        }}>
          <span style={{ color: '#ff4757', fontSize: '13px' }}>⚠️ {apiError}</span>
          <code style={{ 
            background: 'rgba(0,0,0,0.3)', 
            padding: '4px 8px', 
            borderRadius: '4px',
            fontSize: '11px',
            color: '#ffc800'
          }}>cd backend && uvicorn main:app --reload</code>
        </div>
      )}

      {/* Page Content */}
      <div className="page-content" style={{ padding: isMobile ? '16px' : isTablet ? '24px' : '32px' }}>
        {activePage === 'sitemap' && <SiteMapPage isMobile={isMobile} isTablet={isTablet} />}
        {activePage === 'dashboard' && <DashboardPage isMobile={isMobile} isTablet={isTablet} api={dashboardApi} alertsApi={alertsApi} zonesApi={zonesApi} isApiConnected={isApiConnected} />}
        {activePage === 'analytics' && <AnalyticsPage isMobile={isMobile} isTablet={isTablet} api={analyticsApi} isApiConnected={isApiConnected} />}
        {activePage === 'alerts' && <AlertsPage isMobile={isMobile} isTablet={isTablet} api={alertsApi} isApiConnected={isApiConnected} />}
        {activePage === 'zones' && <ZonesPage isMobile={isMobile} isTablet={isTablet} api={zonesApi} equipmentApi={equipmentApi} isApiConnected={isApiConnected} />}
        {activePage === 'equipment' && <EquipmentPage isMobile={isMobile} isTablet={isTablet} api={equipmentApi} isApiConnected={isApiConnected} />}
        {activePage === 'predictions' && <PredictionsPage isMobile={isMobile} isTablet={isTablet} api={predictionsApi} isApiConnected={isApiConnected} />}
        {activePage === 'reports' && <ReportsPage isMobile={isMobile} isTablet={isTablet} api={reportsApi} isApiConnected={isApiConnected} />}
        {activePage === 'settings' && <SettingsPage isMobile={isMobile} isTablet={isTablet} api={settingsApi} isApiConnected={isApiConnected} />}
      </div>
    </div>
  );
};

// ============ SITE MAP PAGE ============
const SiteMapPage = ({ isMobile, isTablet }) => (
  <div>
    <PageHeader 
      title="Application Site Map" 
      subtitle="Complete overview of all pages and their relationships"
      color="#00ff88"
      isMobile={isMobile}
    />
    
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: isMobile ? '20px 0' : '40px 0'
    }}>
      {/* Main Hub */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,255,136,0.05))',
        border: '2px solid #00ff88',
        borderRadius: '20px',
        padding: isMobile ? '16px 24px' : '24px 48px',
        textAlign: 'center',
        marginBottom: isMobile ? '20px' : '40px',
        boxShadow: '0 0 60px rgba(0,255,136,0.2)',
        animation: 'glow 3s infinite'
      }}>
        <div style={{ fontSize: isMobile ? '24px' : '32px', marginBottom: '8px' }}>🏠</div>
        <div style={{ fontSize: isMobile ? '14px' : '18px', fontWeight: '700', color: '#00ff88' }}>DASHBOARD</div>
        <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>Main Control Center</div>
      </div>

      {/* Connection Lines */}
      <div style={{
        width: '2px',
        height: isMobile ? '20px' : '40px',
        background: 'linear-gradient(to bottom, #00ff88, #333)'
      }} />

      {/* Branch Container */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(4, 1fr)' : 'repeat(7, 1fr)',
        gap: isMobile ? '12px' : '20px',
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        padding: isMobile ? '0' : '0 20px'
      }}>
        <SiteMapNode icon="📈" title="Analytics" color="#a55eea" items={['Comparison', 'Trends', 'Patterns']} isMobile={isMobile} />
        <SiteMapNode icon="🚨" title="Alerts" color="#ff4757" items={['Active', 'History', 'Rules']} isMobile={isMobile} />
        <SiteMapNode icon="🏭" title="Zone Map" color="#00d4ff" items={['Floor Plan', 'Heatmap', 'Drill-down']} isMobile={isMobile} />
        <SiteMapNode icon="⚙️" title="Equipment" color="#ff9f43" items={['Assets', 'Health', 'Maintenance']} isMobile={isMobile} />
        <SiteMapNode icon="🔮" title="Predictions" color="#00ff88" items={['Forecast', 'Warnings', 'Budget']} isMobile={isMobile} />
        <SiteMapNode icon="📄" title="Reports" color="#54a0ff" items={['Generate', 'Schedule', 'Export']} isMobile={isMobile} />
        <SiteMapNode icon="⚡" title="Settings" color="#888" items={['Profile', 'Alerts', 'Integrations']} isMobile={isMobile} />
      </div>
    </div>

    {/* Navigation Flow */}
    <div style={{
      marginTop: isMobile ? '30px' : '60px',
      background: 'rgba(255,255,255,0.02)',
      borderRadius: '16px',
      padding: isMobile ? '16px' : '24px',
      border: '1px solid rgba(255,255,255,0.06)'
    }}>
      <div style={{ fontSize: '12px', fontWeight: '600', color: '#888', marginBottom: '20px', letterSpacing: '1px' }}>
        USER FLOW EXAMPLES
      </div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
        gap: '16px'
      }}>
        <FlowCard 
          title="Anomaly Investigation" 
          steps={['Dashboard', 'See Alert', 'Click Zone', 'View Equipment', 'Check History']}
          color="#ff4757"
          isMobile={isMobile}
        />
        <FlowCard 
          title="Monthly Report" 
          steps={['Reports', 'Select Range', 'Add Insights', 'Export PDF', 'Email Send']}
          color="#54a0ff"
          isMobile={isMobile}
        />
        <FlowCard 
          title="Cost Analysis" 
          steps={['Analytics', 'Comparison', 'Select Periods', 'View Savings', 'Predict Future']}
          color="#ffc800"
          isMobile={isMobile}
        />
      </div>
    </div>
  </div>
);

const SiteMapNode = ({ icon, title, color, items, isMobile }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{
      background: `${color}15`,
      border: `1px solid ${color}40`,
      borderRadius: isMobile ? '12px' : '16px',
      padding: isMobile ? '12px' : '20px',
      textAlign: 'center',
      width: '100%',
      transition: 'all 0.3s ease'
    }}
    className="card-hover"
    >
      <div style={{ fontSize: isMobile ? '20px' : '24px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontSize: isMobile ? '11px' : '12px', fontWeight: '600', color }}>{title}</div>
      {!isMobile && (
        <div style={{ marginTop: '12px' }}>
          {items.map((item, i) => (
            <div key={i} style={{ fontSize: '10px', color: '#666', padding: '2px 0' }}>• {item}</div>
          ))}
        </div>
      )}
    </div>
  </div>
);

const FlowCard = ({ title, steps, color, isMobile }) => (
  <div style={{
    background: `${color}08`,
    border: `1px solid ${color}20`,
    borderRadius: '12px',
    padding: isMobile ? '12px' : '16px'
  }}
  className="card-hover"
  >
    <div style={{ fontSize: '12px', fontWeight: '600', color, marginBottom: '12px' }}>{title}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      {steps.map((step, i) => (
        <React.Fragment key={i}>
          <span style={{
            padding: '4px 10px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '6px',
            fontSize: isMobile ? '9px' : '10px',
            color: '#ccc'
          }}>{step}</span>
          {i < steps.length - 1 && <span style={{ color: '#444' }}>→</span>}
        </React.Fragment>
      ))}
    </div>
  </div>
);

// ============ DASHBOARD PAGE ============
const DashboardPage = ({ isMobile, isTablet, api, alertsApi, zonesApi, isApiConnected }) => {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [zones, setZones] = useState([]);
  const [insight, setInsight] = useState(null);
  const [consumptionData, setConsumptionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!isApiConnected) {
        setLoading(false);
        return;
      }
      try {
        const [statsData, alertsData, zonesData, insightData, consumptionRes] = await Promise.all([
          api.getStats(),
          alertsApi.getActive(),
          zonesApi.getList(),
          api.getInsight(),
          api.getConsumption()
        ]);
        setStats(statsData);
        setAlerts(alertsData.slice(0, 5));
        setZones(zonesData);
        setInsight(insightData);
        setConsumptionData(consumptionRes);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [api, alertsApi, zonesApi, isApiConnected]);

  // Generate fresh AI insight
  const generateAiInsight = async () => {
    setAiLoading(true);
    try {
      const response = await aiApi.getInsight();
      if (response.generated) {
        setInsight({ message: response.insight });
      }
    } catch (error) {
      console.error('Error generating AI insight:', error);
    } finally {
      setAiLoading(false);
    }
  };

  // Get full AI analysis
  const getFullAnalysis = async () => {
    setAiLoading(true);
    try {
      const response = await aiApi.getFullAnalysis();
      if (response.analyses) {
        setAiAnalysis(response.analyses);
        setShowAiPanel(true);
      }
    } catch (error) {
      console.error('Error getting AI analysis:', error);
    } finally {
      setAiLoading(false);
    }
  };

  // Chat with AI
  const handleChat = async () => {
    if (!chatInput.trim()) return;
    setChatLoading(true);
    try {
      const response = await aiApi.chat(chatInput);
      setChatResponse(response.response);
      setChatInput('');
    } catch (error) {
      console.error('Error chatting with AI:', error);
      setChatResponse('Unable to get response. Please try again.');
    } finally {
      setChatLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hr ago`;
    return `${Math.floor(diffHrs / 24)} days ago`;
  };

  // Fallback data if API not connected
  const displayStats = stats || {
    currentLoad: { value: 2450, capacity: 5000, percent: 49 },
    todaysCost: { value: 1247, changePercent: 12, percent: 65 },
    activeAlerts: { value: 3, critical: 2, warning: 1, percent: 30 },
    efficiency: { value: 87, target: 90, percent: 87 }
  };

  const displayZones = zones.length > 0 ? zones : [
    { id: 'A', name: 'Zone A', label: 'Production', currentLoad: 1200, status: 'normal' },
    { id: 'B', name: 'Zone B', label: 'Warehouse', currentLoad: 890, status: 'warning' },
    { id: 'C', name: 'Zone C', label: 'Office', currentLoad: 340, status: 'normal' },
    { id: 'D', name: 'Zone D', label: 'Assembly', currentLoad: 1450, status: 'critical' }
  ];

  const displayAlerts = alerts.length > 0 ? alerts : [
    { id: 1, severity: 'critical', timestamp: new Date().toISOString(), description: 'Motor 3 consumption spike: 340% above baseline' },
    { id: 2, severity: 'critical', timestamp: new Date().toISOString(), description: 'Zone D exceeding threshold limit' },
    { id: 3, severity: 'warning', timestamp: new Date().toISOString(), description: 'HVAC efficiency dropped to 72%' }
  ];

  const displayInsight = insight || { message: "Your facility is using 15% more energy than last Tuesday. Primary driver: Zone D assembly line running 2 hours longer than scheduled." };

  return (
    <div>
      <PageHeader 
        title="Dashboard" 
        subtitle="Main control center — first thing users see after login"
        color="#00ff88"
        isMobile={isMobile}
      />

      {/* Top Stats Row */}
      <SectionLabel>QUICK STATS BAR</SectionLabel>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', 
        gap: isMobile ? '12px' : '16px', 
        marginBottom: isMobile ? '24px' : '32px' 
      }}>
        <StatCard 
          label="Current Load" 
          value={`${displayStats.currentLoad.value.toLocaleString()} kW`} 
          subtext={`of ${displayStats.currentLoad.capacity.toLocaleString()} kW capacity`} 
          percent={displayStats.currentLoad.percent} 
          color="#00ff88" 
          isMobile={isMobile} 
        />
        <StatCard 
          label="Today's Cost" 
          value={`$${displayStats.todaysCost.value.toLocaleString()}`} 
          subtext={`+${displayStats.todaysCost.changePercent}% vs yesterday`} 
          percent={displayStats.todaysCost.percent} 
          color="#ffc800" 
          isMobile={isMobile} 
        />
        <StatCard 
          label="Active Alerts" 
          value={displayStats.activeAlerts.value.toString()} 
          subtext={`${displayStats.activeAlerts.critical} critical, ${displayStats.activeAlerts.warning} warning`} 
          percent={displayStats.activeAlerts.percent} 
          color="#ff4757" 
          isMobile={isMobile} 
        />
        <StatCard 
          label="Efficiency" 
          value={`${displayStats.efficiency.value}%`} 
          subtext={`Target: ${displayStats.efficiency.target}%`} 
          percent={displayStats.efficiency.percent} 
          color="#00d4ff" 
          isMobile={isMobile} 
        />
      </div>

      {/* Main Content Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr' : '2fr 1fr', 
        gap: isMobile ? '16px' : '24px', 
        marginBottom: isMobile ? '24px' : '32px' 
      }}>
        <div>
          <SectionLabel>REAL-TIME CONSUMPTION GRAPH</SectionLabel>
          <ComponentCard height={isMobile ? '220px' : '280px'}>
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: '#888' }}>Power (kW)</span>
                <div style={{ display: 'flex', gap: isMobile ? '8px' : '12px', fontSize: '10px' }}>
                  <span style={{ color: '#00ff88' }}>● Live</span>
                  <span style={{ color: '#444' }}>● Yesterday</span>
                  {!isMobile && <span style={{ color: '#333' }}>● Baseline</span>}
                </div>
              </div>
              <ConsumptionGraph data={consumptionData} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#666' }}>
                <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>Now</span>
              </div>
            </div>
          </ComponentCard>
        </div>

        <div>
          <SectionLabel>LIVE ALERTS FEED</SectionLabel>
          <ComponentCard height={isMobile ? '200px' : '280px'}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', height: '100%', overflowY: 'auto' }}>
              {displayAlerts.map((alert, idx) => (
                <AlertItem 
                  key={alert.id || idx}
                  severity={alert.severity} 
                  time={formatTime(alert.timestamp)} 
                  text={alert.description || alert.title} 
                  isMobile={isMobile} 
                />
              ))}
            </div>
          </ComponentCard>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', 
        gap: isMobile ? '16px' : '24px' 
      }}>
        <div>
          <SectionLabel>ZONE QUICK VIEW</SectionLabel>
          <ComponentCard height="200px">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', height: '100%' }}>
              {displayZones.slice(0, 4).map(zone => (
                <ZoneMini 
                  key={zone.id}
                  label={`${zone.name} - ${zone.label}`} 
                  value={`${zone.currentLoad.toLocaleString()} kW`} 
                  status={zone.status} 
                />
              ))}
            </div>
          </ComponentCard>
        </div>

        <div>
          <SectionLabel>AI INSIGHT <span style={{ color: '#00ff88', fontSize: '8px', marginLeft: '6px' }}>● GEMINI</span></SectionLabel>
          <ComponentCard height="200px">
            <div style={{
              background: 'linear-gradient(135deg, rgba(0,255,136,0.1), rgba(0,212,255,0.05))',
              borderRadius: '12px',
              padding: isMobile ? '12px' : '16px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '20px' }}>🤖</span>
                  {aiLoading && <span style={{ fontSize: '10px', color: '#00ff88' }}>Analyzing...</span>}
                </div>
                <div style={{ fontSize: isMobile ? '12px' : '13px', color: '#fff', lineHeight: 1.5, maxHeight: '80px', overflow: 'auto' }}>
                  "{displayInsight.message}"
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={generateAiInsight}
                  disabled={aiLoading}
                  style={{
                    flex: 1,
                    background: 'rgba(0,255,136,0.2)',
                    border: '1px solid rgba(0,255,136,0.3)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#00ff88',
                    fontSize: '10px',
                    cursor: aiLoading ? 'wait' : 'pointer',
                    opacity: aiLoading ? 0.6 : 1
                  }}>🔄 Refresh</button>
                <button 
                  onClick={getFullAnalysis}
                  disabled={aiLoading}
                  style={{
                    flex: 1,
                    background: 'rgba(0,212,255,0.2)',
                    border: '1px solid rgba(0,212,255,0.3)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#00d4ff',
                    fontSize: '10px',
                    cursor: aiLoading ? 'wait' : 'pointer',
                    opacity: aiLoading ? 0.6 : 1
                  }}>📊 Full Analysis</button>
              </div>
            </div>
          </ComponentCard>
        </div>

        <div style={{ gridColumn: isMobile ? 'auto' : isTablet ? 'span 2' : 'auto' }}>
          <SectionLabel>QUICK ACTIONS</SectionLabel>
          <ComponentCard height={isTablet && !isMobile ? 'auto' : '200px'}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: isTablet && !isMobile ? 'repeat(2, 1fr)' : '1fr', 
              gap: '10px' 
            }}>
              <QuickAction icon="📄" label="Generate Report" />
              <QuickAction icon="🔔" label="Configure Alerts" />
              <QuickAction icon="📊" label="Compare Periods" />
              <QuickAction icon="📧" label="Email Summary" />
            </div>
          </ComponentCard>
        </div>
      </div>

      {/* AI Analysis Panel */}
      {showAiPanel && aiAnalysis && (
        <div style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <SectionLabel>🤖 AI FULL ANALYSIS</SectionLabel>
            <button 
              onClick={() => setShowAiPanel(false)}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '6px',
                padding: '6px 12px',
                color: '#888',
                fontSize: '11px',
                cursor: 'pointer'
              }}>Close ✕</button>
          </div>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', 
            gap: '16px' 
          }}>
            <ComponentCard>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#00ff88', marginBottom: '8px' }}>⚡ Energy Insight</div>
              <div style={{ fontSize: '12px', color: '#ccc', lineHeight: 1.6 }}>{aiAnalysis.energyInsight}</div>
            </ComponentCard>
            <ComponentCard>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#ff4757', marginBottom: '8px' }}>🚨 Alerts Analysis</div>
              <div style={{ fontSize: '12px', color: '#ccc', lineHeight: 1.6 }}>{aiAnalysis.alertsAnalysis}</div>
            </ComponentCard>
            <ComponentCard>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#00d4ff', marginBottom: '8px' }}>🏭 Zones Analysis</div>
              <div style={{ fontSize: '12px', color: '#ccc', lineHeight: 1.6 }}>{aiAnalysis.zonesAnalysis}</div>
            </ComponentCard>
            <ComponentCard>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#ff9f43', marginBottom: '8px' }}>⚙️ Equipment Report</div>
              <div style={{ fontSize: '12px', color: '#ccc', lineHeight: 1.6 }}>{aiAnalysis.equipmentReport}</div>
            </ComponentCard>
          </div>
        </div>
      )}

      {/* AI Chat Section */}
      <div style={{ marginTop: '24px' }}>
        <SectionLabel>💬 ASK AI ASSISTANT</SectionLabel>
        <ComponentCard>
          <div style={{ display: 'flex', gap: '12px', flexDirection: isMobile ? 'column' : 'row' }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleChat()}
              placeholder="Ask about energy usage, costs, equipment health..."
              style={{
                flex: 1,
                padding: '12px 16px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                color: '#fff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
            <button
              onClick={handleChat}
              disabled={chatLoading || !chatInput.trim()}
              style={{
                padding: '12px 24px',
                background: chatLoading ? 'rgba(0,255,136,0.1)' : 'linear-gradient(135deg, #00ff88, #00aa55)',
                border: 'none',
                borderRadius: '10px',
                color: chatLoading ? '#00ff88' : '#000',
                fontSize: '13px',
                fontWeight: '600',
                cursor: chatLoading ? 'wait' : 'pointer',
                minWidth: '100px'
              }}
            >{chatLoading ? '...' : '🤖 Ask'}</button>
          </div>
          {chatResponse && (
            <div style={{
              marginTop: '16px',
              padding: '16px',
              background: 'rgba(0,255,136,0.05)',
              border: '1px solid rgba(0,255,136,0.2)',
              borderRadius: '10px'
            }}>
              <div style={{ fontSize: '10px', color: '#00ff88', marginBottom: '8px', fontWeight: '600' }}>AI RESPONSE</div>
              <div style={{ fontSize: '13px', color: '#e0e0e0', lineHeight: 1.6 }}>{chatResponse}</div>
            </div>
          )}
        </ComponentCard>
      </div>
    </div>
  );
};

// ============ ANALYTICS PAGE ============
const AnalyticsPage = ({ isMobile, isTablet, api, isApiConnected }) => {
  const [analytics, setAnalytics] = useState(null);
  const [byZone, setByZone] = useState([]);
  const [byTime, setByTime] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!isApiConnected) {
        setLoading(false);
        return;
      }
      try {
        const [analyticsData, zoneData, timeData] = await Promise.all([
          api.getComparison(),
          api.getZoneBreakdown(),
          api.getTimeBreakdown()
        ]);
        setAnalytics(analyticsData);
        setByZone(zoneData);
        setByTime(timeData);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [api, isApiConnected]);

  const current = analytics?.currentPeriod || { totalConsumption: 42500, totalCost: 8456, peakDemand: 3200, avgEfficiency: 86 };
  const previous = analytics?.previousPeriod || { totalConsumption: 46350, totalCost: 9238, peakDemand: 3134, avgEfficiency: 82 };
  
  const consumptionChange = ((current.totalConsumption - previous.totalConsumption) / previous.totalConsumption * 100).toFixed(1);
  const costChange = current.totalCost - previous.totalCost;
  const peakChange = ((current.peakDemand - previous.peakDemand) / previous.peakDemand * 100).toFixed(1);
  const effChange = current.avgEfficiency - previous.avgEfficiency;

  const displayByZone = byZone.length > 0 ? byZone : [
    { zone: "Zone D - Assembly", percentage: 38, amount: 16150, color: "#ff4757" },
    { zone: "Zone A - Production", percentage: 28, amount: 11900, color: "#00ff88" },
    { zone: "Zone B - Warehouse", percentage: 21, amount: 8925, color: "#ffc800" },
    { zone: "Zone C - Office", percentage: 13, amount: 5525, color: "#00d4ff" }
  ];

  const displayByTime = byTime.length > 0 ? byTime : [
    { period: "Peak Hours (9AM-5PM)", percentage: 52, amount: 22100, color: "#ff9f43" },
    { period: "Evening (5PM-10PM)", percentage: 24, amount: 10200, color: "#a55eea" },
    { period: "Night (10PM-6AM)", percentage: 18, amount: 7650, color: "#54a0ff" },
    { period: "Morning (6AM-9AM)", percentage: 6, amount: 2550, color: "#00ff88" }
  ];

  return (
    <div>
      <PageHeader 
        title="Analytics & Comparison" 
        subtitle="Deep dive into historical data and trends"
        color="#a55eea"
        isMobile={isMobile}
      />

      {/* Filter Bar */}
      <SectionLabel>FILTERS & CONTROLS</SectionLabel>
      <ComponentCard>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(4, 1fr) auto',
          gap: '16px', 
          alignItems: 'end'
        }}>
          <FilterSelect label="Time Range" options={['Last 7 Days', 'Last 30 Days', 'Last Quarter', 'Custom']} />
          <FilterSelect label="Compare To" options={['Previous Period', 'Same Period Last Year', 'Baseline']} />
          <FilterSelect label="Zones" options={['All Zones', 'Zone A', 'Zone B', 'Zone C', 'Zone D']} />
          <FilterSelect label="Metric" options={['Energy (kWh)', 'Cost ($)', 'Carbon (kg)']} />
          <button style={{
            padding: '12px 20px',
            background: '#a55eea',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            width: isMobile ? '100%' : 'auto',
            minHeight: '44px'
          }}>Apply Filters</button>
        </div>
      </ComponentCard>

      {/* Comparison Chart */}
      <div style={{ marginTop: '24px' }}>
        <SectionLabel>PERIOD COMPARISON</SectionLabel>
        <ComponentCard height={isMobile ? '260px' : '320px'}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between', 
              marginBottom: '16px',
              gap: '8px'
            }}>
              <div>
                <span style={{ fontSize: isMobile ? '20px' : '24px', fontWeight: '700', color: '#fff' }}>
                  {current.totalConsumption.toLocaleString()} kWh
                </span>
                <span style={{ fontSize: '12px', color: consumptionChange < 0 ? '#00ff88' : '#ff4757', marginLeft: '12px' }}>
                  {consumptionChange < 0 ? '↓' : '↑'} {Math.abs(consumptionChange)}% vs previous
                </span>
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '11px' }}>
                <span style={{ color: '#a55eea' }}>■ This Period</span>
                <span style={{ color: '#555' }}>■ Previous Period</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <GraphPlaceholder color="#a55eea" />
            </div>
          </div>
        </ComponentCard>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', 
        gap: isMobile ? '12px' : '16px', 
        marginTop: '24px' 
      }}>
        <AnalyticsStat label="Total Consumption" value={`${current.totalConsumption.toLocaleString()} kWh`} change={`${consumptionChange}%`} positive={consumptionChange < 0} isMobile={isMobile} />
        <AnalyticsStat label="Total Cost" value={`$${current.totalCost.toLocaleString()}`} change={`${costChange < 0 ? '' : '+'}$${costChange}`} positive={costChange < 0} isMobile={isMobile} />
        <AnalyticsStat label="Peak Demand" value={`${current.peakDemand.toLocaleString()} kW`} change={`${peakChange > 0 ? '+' : ''}${peakChange}%`} negative={peakChange > 0} isMobile={isMobile} />
        <AnalyticsStat label="Avg Efficiency" value={`${current.avgEfficiency}%`} change={`${effChange > 0 ? '+' : ''}${effChange}%`} positive={effChange > 0} isMobile={isMobile} />
      </div>

      {/* Breakdown */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
        gap: isMobile ? '16px' : '24px', 
        marginTop: '24px' 
      }}>
        <div>
          <SectionLabel>CONSUMPTION BY ZONE</SectionLabel>
          <ComponentCard height="auto">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {displayByZone.map((item, i) => (
                <BreakdownBar 
                  key={i}
                  label={item.zone} 
                  value={`${item.percentage}%`} 
                  amount={`${item.amount.toLocaleString()} kWh`} 
                  color={item.color} 
                  isMobile={isMobile} 
                />
              ))}
            </div>
          </ComponentCard>
        </div>

        <div>
          <SectionLabel>CONSUMPTION BY TIME</SectionLabel>
          <ComponentCard height="auto">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {displayByTime.map((item, i) => (
                <BreakdownBar 
                  key={i}
                  label={item.period} 
                  value={`${item.percentage}%`} 
                  amount={`${item.amount.toLocaleString()} kWh`} 
                  color={item.color} 
                  isMobile={isMobile} 
                />
              ))}
            </div>
          </ComponentCard>
        </div>
      </div>
    </div>
  );
};

// ============ ALERTS PAGE ============
const AlertsPage = ({ isMobile, isTablet, api, isApiConnected }) => {
  const [summary, setSummary] = useState({ critical: 2, warning: 5, info: 12, resolved: 47 });
  const [alerts, setAlerts] = useState([]);
  const [rules, setRules] = useState([]);
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!isApiConnected) {
        setLoading(false);
        return;
      }
      try {
        const [summaryData, alertsData, rulesData, channelsData] = await Promise.all([
          api.getSummary(),
          api.getActive(),
          api.getRules(),
          api.getChannels()
        ]);
        setSummary(summaryData);
        setAlerts(alertsData);
        setRules(rulesData);
        setChannels(channelsData);
      } catch (error) {
        console.error('Error fetching alerts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [api, isApiConnected]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffHrs / 24)} days ago`;
  };

  const handleRuleToggle = async (ruleId, currentActive) => {
    try {
      await api.updateRule(ruleId, !currentActive);
      setRules(rules.map(r => r.id === ruleId ? { ...r, active: !currentActive } : r));
    } catch (error) {
      console.error('Error updating rule:', error);
    }
  };

  const displayAlerts = alerts.length > 0 ? alerts : [
    { id: 1, severity: 'critical', title: 'Motor 3 Consumption Spike', location: 'Zone D - Assembly Line 2', timestamp: new Date().toISOString(), description: 'Power consumption at 340% of baseline.' },
    { id: 2, severity: 'critical', title: 'Zone D Threshold Exceeded', location: 'Zone D - Overall', timestamp: new Date().toISOString(), description: 'Total zone consumption exceeds configured 1,400 kW limit.' },
    { id: 3, severity: 'warning', title: 'HVAC Efficiency Drop', location: 'Zone C - Office Building', timestamp: new Date().toISOString(), description: 'HVAC system efficiency dropped to 72%.' }
  ];

  const displayRules = rules.length > 0 ? rules : [
    { id: 'R1', label: 'Consumption Spike', condition: '> 200% baseline', active: true },
    { id: 'R2', label: 'Zone Threshold', condition: '> configured limit', active: true },
    { id: 'R3', label: 'Equipment Anomaly', condition: 'AI detected', active: true },
    { id: 'R4', label: 'After-Hours Usage', condition: 'outside schedule', active: true },
    { id: 'R5', label: 'Efficiency Drop', condition: '< 75% efficiency', active: true },
    { id: 'R6', label: 'Predicted Failure', condition: 'AI confidence > 80%', active: false }
  ];

  const displayChannels = channels.length > 0 ? channels : [
    { id: 'C1', icon: '📧', label: 'Email', status: 'Connected', detail: 'team@company.com' },
    { id: 'C2', icon: '💬', label: 'Slack', status: 'Connected', detail: '#alerts channel' },
    { id: 'C3', icon: '📱', label: 'SMS', status: '2 numbers', detail: '+1 (555) ***-1234' },
    { id: 'C4', icon: '🔔', label: 'Push', status: 'Enabled', detail: 'Mobile app' }
  ];

  return (
    <div>
      <PageHeader 
        title="Alerts & Notifications" 
        subtitle="Monitor and manage all system alerts"
        color="#ff4757"
        isMobile={isMobile}
      />

      {/* Alert Summary */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', 
        gap: isMobile ? '12px' : '16px', 
        marginBottom: isMobile ? '24px' : '32px' 
      }}>
        <AlertSummaryCard type="critical" count={summary.critical} label="Critical" isMobile={isMobile} />
        <AlertSummaryCard type="warning" count={summary.warning} label="Warnings" isMobile={isMobile} />
        <AlertSummaryCard type="info" count={summary.info} label="Info" isMobile={isMobile} />
        <AlertSummaryCard type="resolved" count={summary.resolved} label="Resolved Today" isMobile={isMobile} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr' : '2fr 1fr', gap: isMobile ? '16px' : '24px' }}>
        {/* Active Alerts List */}
        <div>
          <SectionLabel>ACTIVE ALERTS</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {displayAlerts.filter(a => a.severity !== 'resolved').slice(0, 5).map((alert, idx) => (
                <AlertRow 
                  key={alert.id || idx}
                  severity={alert.severity}
                  title={alert.title}
                  location={alert.location}
                  time={formatTime(alert.timestamp)}
                  description={alert.description}
                />
              ))}
            </div>
          </ComponentCard>
        </div>

        {/* Alert Rules */}
        <div>
          <SectionLabel>ALERT RULES</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {displayRules.map((rule, idx) => (
                <AlertRule 
                  key={rule.id || idx}
                  label={rule.label} 
                  condition={rule.condition} 
                  active={rule.active}
                  onToggle={() => handleRuleToggle(rule.id, rule.active)}
                />
              ))}
            </div>
            <button style={{
              width: '100%',
              marginTop: '16px',
              padding: '12px',
              background: 'rgba(255,71,87,0.15)',
              border: '1px solid rgba(255,71,87,0.3)',
              borderRadius: '8px',
              color: '#ff4757',
              fontSize: '12px',
              cursor: 'pointer'
            }}>+ Add New Rule</button>
          </ComponentCard>

          <div style={{ marginTop: '24px' }}>
            <SectionLabel>NOTIFICATION CHANNELS</SectionLabel>
            <ComponentCard>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {displayChannels.map((channel, idx) => (
                  <NotificationChannel 
                    key={channel.id || idx}
                    icon={channel.icon} 
                    label={channel.label} 
                    status={channel.status} 
                    email={channel.detail} 
                  />
                ))}
              </div>
            </ComponentCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ ZONES PAGE ============
const ZonesPage = ({ isMobile, isTablet }) => (
  <div>
    <PageHeader 
      title="Zone Mapping" 
      subtitle="Interactive facility floor plan with real-time data"
      color="#00d4ff"
      isMobile={isMobile}
    />

    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr' : '2fr 1fr', gap: isMobile ? '16px' : '24px' }}>
      {/* Floor Plan */}
      <div>
        <SectionLabel>FACILITY MAP</SectionLabel>
        <ComponentCard height="500px">
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Toolbar */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <MapTool icon="🔍" label="Zoom" active />
              <MapTool icon="🖐️" label="Pan" />
              <MapTool icon="📍" label="Select" />
              <MapTool icon="🌡️" label="Heatmap" />
              <div style={{ marginLeft: 'auto', fontSize: '11px', color: '#888' }}>
                View: <span style={{ color: '#00d4ff' }}>Floor 1</span> | Floor 2 | Outdoor
              </div>
            </div>
            
            {/* Map Area */}
            <div style={{
              flex: 1,
              background: 'rgba(0,212,255,0.03)',
              borderRadius: '12px',
              border: '1px solid rgba(0,212,255,0.2)',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gridTemplateRows: 'repeat(3, 1fr)',
              gap: '8px',
              padding: '16px'
            }}>
              <ZoneBlock label="Zone A" sublabel="Production" status="normal" size="large" />
              <ZoneBlock label="" sublabel="Hallway" status="normal" size="small" />
              <ZoneBlock label="Zone C" sublabel="Office" status="normal" size="medium" />
              <ZoneBlock label="" sublabel="Reception" status="normal" size="small" />
              <ZoneBlock label="" sublabel="" status="empty" />
              <ZoneBlock label="Zone B" sublabel="Warehouse" status="warning" size="large" />
              <ZoneBlock label="" sublabel="Storage" status="normal" size="small" />
              <ZoneBlock label="" sublabel="" status="empty" />
              <ZoneBlock label="Zone D" sublabel="Assembly" status="critical" size="xlarge" highlight />
              <ZoneBlock label="" sublabel="Loading" status="normal" size="medium" />
            </div>
          </div>
        </ComponentCard>
      </div>

      {/* Zone Details Panel */}
      <div>
        <SectionLabel>SELECTED: ZONE D</SectionLabel>
        <ComponentCard>
          <div style={{
            padding: '16px',
            background: 'rgba(255,71,87,0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(255,71,87,0.3)',
            marginBottom: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#fff' }}>Zone D - Assembly</div>
                <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>Floor 1, Section 4</div>
              </div>
              <div style={{
                padding: '6px 12px',
                background: '#ff4757',
                borderRadius: '100px',
                fontSize: '10px',
                fontWeight: '600',
                color: '#fff'
              }}>CRITICAL</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            <ZoneDetailStat label="Current Load" value="1,450 kW" />
            <ZoneDetailStat label="Threshold" value="1,400 kW" />
            <ZoneDetailStat label="Today's Usage" value="8,240 kWh" />
            <ZoneDetailStat label="Cost Today" value="$1,648" />
          </div>

          <SectionLabel>EQUIPMENT IN ZONE</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
            <ZoneEquipment name="Assembly Line 1" power="420 kW" status="normal" />
            <ZoneEquipment name="Assembly Line 2" power="580 kW" status="critical" />
            <ZoneEquipment name="Motor 3" power="340 kW" status="critical" />
            <ZoneEquipment name="Conveyor System" power="110 kW" status="normal" />
          </div>
        </ComponentCard>
      </div>
    </div>
  </div>
);

// ============ EQUIPMENT PAGE ============
const EquipmentPage = ({ isMobile, isTablet, api, isApiConnected }) => {
  const [summary, setSummary] = useState({ total: 47, online: 43, warning: 3, critical: 1, maintenanceDue: 5 });
  const [equipment, setEquipment] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!isApiConnected) {
        setLoading(false);
        return;
      }
      try {
        const [summaryData, equipmentData] = await Promise.all([
          api.getSummary(),
          api.getList()
        ]);
        setSummary(summaryData);
        setEquipment(equipmentData);
      } catch (error) {
        console.error('Error fetching equipment:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [api, isApiConnected]);

  const displayEquipment = equipment.length > 0 ? equipment : [
    { id: 'E1', name: 'Motor 3', zoneName: 'Zone D', power: 340, health: 23, status: 'critical' },
    { id: 'E2', name: 'Assembly Line 2', zoneName: 'Zone D', power: 580, health: 45, status: 'warning' },
    { id: 'E3', name: 'HVAC Unit C', zoneName: 'Zone C', power: 120, health: 68, status: 'warning' },
    { id: 'E4', name: 'Compressor A', zoneName: 'Zone B', power: 95, health: 72, status: 'warning' },
    { id: 'E5', name: 'Assembly Line 1', zoneName: 'Zone D', power: 420, health: 89, status: 'normal' },
    { id: 'E6', name: 'Conveyor System', zoneName: 'Zone D', power: 110, health: 92, status: 'normal' },
    { id: 'E7', name: 'Main Generator', zoneName: 'Zone A', power: 850, health: 94, status: 'normal' }
  ];

  // Sort by health (lowest first)
  const sortedEquipment = [...displayEquipment].sort((a, b) => a.health - b.health);

  return (
    <div>
      <PageHeader 
        title="Equipment Monitor" 
        subtitle="Track all assets, health scores, and maintenance"
        color="#ff9f43"
        isMobile={isMobile}
      />

      {/* Equipment Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)', 
        gap: isMobile ? '12px' : '16px', 
        marginBottom: isMobile ? '24px' : '32px' 
      }}>
        <EquipmentStat label="Total Assets" value={summary.total.toString()} icon="⚙️" />
        <EquipmentStat label="Online" value={summary.online.toString()} icon="✅" color="#00ff88" />
        <EquipmentStat label="Warning" value={summary.warning.toString()} icon="⚠️" color="#ffc800" />
        <EquipmentStat label="Critical" value={summary.critical.toString()} icon="🚨" color="#ff4757" />
        <EquipmentStat label="Maintenance Due" value={summary.maintenanceDue.toString()} icon="🔧" color="#54a0ff" />
      </div>

      {/* Equipment List */}
      <SectionLabel>EQUIPMENT LIST</SectionLabel>
      <ComponentCard>
        {/* Table Header */}
        {!isMobile && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
            gap: '16px',
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '8px',
            marginBottom: '8px',
            fontSize: '10px',
            fontWeight: '600',
            color: '#888',
            letterSpacing: '0.5px'
          }}>
            <span>EQUIPMENT NAME</span>
            <span>ZONE</span>
            <span>POWER</span>
            <span>HEALTH</span>
            <span>STATUS</span>
            <span>ACTIONS</span>
          </div>
        )}

        {sortedEquipment.map((eq, idx) => (
          <EquipmentRow 
            key={eq.id || idx}
            name={eq.name} 
            zone={eq.zoneName} 
            power={`${eq.power} kW`} 
            health={eq.health} 
            status={eq.status}
            isMobile={isMobile}
            onView={() => setSelectedEquipment(eq)}
          />
        ))}
      </ComponentCard>

      {/* Equipment Detail Modal Preview */}
      {selectedEquipment && (
        <div style={{ marginTop: '24px' }}>
          <SectionLabel>EQUIPMENT DETAIL: {selectedEquipment.name.toUpperCase()}</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr', gap: '20px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#888', marginBottom: '8px' }}>General Info</div>
                <div style={{ fontSize: '11px', color: '#ccc', lineHeight: 2 }}>
                  <div>Equipment ID: <span style={{ color: '#fff' }}>{selectedEquipment.id}</span></div>
                  <div>Model: <span style={{ color: '#fff' }}>{selectedEquipment.model || 'N/A'}</span></div>
                  <div>Serial: <span style={{ color: '#fff' }}>{selectedEquipment.serial || 'N/A'}</span></div>
                  <div>Location: <span style={{ color: '#fff' }}>{selectedEquipment.zoneName}</span></div>
                  <div>Rated Power: <span style={{ color: '#fff' }}>{selectedEquipment.power} kW</span></div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#888', marginBottom: '8px' }}>Performance</div>
                <div style={{ fontSize: '11px', color: '#ccc', lineHeight: 2 }}>
                  <div>Health Score: <span style={{ color: selectedEquipment.health > 70 ? '#00ff88' : selectedEquipment.health > 40 ? '#ffc800' : '#ff4757' }}>{selectedEquipment.health}%</span></div>
                  <div>Status: <span style={{ color: selectedEquipment.status === 'normal' ? '#00ff88' : selectedEquipment.status === 'warning' ? '#ffc800' : '#ff4757', textTransform: 'capitalize' }}>{selectedEquipment.status}</span></div>
                  <div>Efficiency: <span style={{ color: '#fff' }}>--</span></div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#888', marginBottom: '8px' }}>Maintenance</div>
                <div style={{ fontSize: '11px', color: '#ccc', lineHeight: 2 }}>
                  <div>Last Service: <span style={{ color: '#fff' }}>{selectedEquipment.lastService || 'N/A'}</span></div>
                  <div>Next Service: <span style={{ color: '#fff' }}>{selectedEquipment.nextService || 'N/A'}</span></div>
                  <div>Install Date: <span style={{ color: '#fff' }}>{selectedEquipment.installDate || 'N/A'}</span></div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setSelectedEquipment(null)}
              style={{
                marginTop: '16px',
                padding: '10px 20px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#888',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >Close Details</button>
          </ComponentCard>
        </div>
      )}
    </div>
  );
};

// ============ PREDICTIONS PAGE ============
const PredictionsPage = ({ isMobile, isTablet, api, isApiConnected }) => {
  const [forecasts, setForecasts] = useState([]);
  const [equipmentRisk, setEquipmentRisk] = useState([]);
  const [costProjections, setCostProjections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!isApiConnected) {
        setLoading(false);
        return;
      }
      try {
        const [forecastsData, riskData, costData] = await Promise.all([
          api.getForecasts(),
          api.getEquipmentRisk(),
          api.getCostProjections()
        ]);
        setForecasts(forecastsData);
        setEquipmentRisk(riskData);
        setCostProjections(costData);
      } catch (error) {
        console.error('Error fetching predictions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [api, isApiConnected]);

  const displayForecasts = forecasts.length > 0 ? forecasts : [
    { id: 1, icon: '📈', title: 'Usage Forecast', prediction: "You'll use approximately 48,200 kWh this month", confidence: 92, color: '#00ff88' },
    { id: 2, icon: '💰', title: 'Budget Alert', prediction: "At current rate, you'll exceed budget by $2,400 on Dec 28", confidence: 87, color: '#ffc800', warning: true },
    { id: 3, icon: '⚠️', title: 'Equipment Warning', prediction: 'Motor 3 shows patterns similar to units that failed within 2 weeks', confidence: 78, color: '#ff4757', critical: true }
  ];

  const displayRisk = equipmentRisk.length > 0 ? equipmentRisk : [
    { equipment: 'Motor 3', risk: 78, timeframe: '< 2 weeks' },
    { equipment: 'HVAC Unit C', risk: 45, timeframe: '< 1 month' },
    { equipment: 'Compressor A', risk: 32, timeframe: '< 2 months' },
    { equipment: 'Assembly Line 2', risk: 28, timeframe: '< 2 months' }
  ];

  const displayCost = costProjections.length > 0 ? costProjections : [
    { period: 'This Week', amount: 2840, trend: '+5%', positive: false },
    { period: 'This Month', amount: 9640, trend: '-3%', positive: true },
    { period: 'This Quarter', amount: 28500, trend: '-8%', positive: true },
    { period: 'Yearly Est.', amount: 112000, trend: '-12%', positive: true }
  ];

  return (
    <div>
      <PageHeader 
        title="AI Predictions" 
        subtitle="Machine learning forecasts and early warnings"
        color="#00ff88"
        isMobile={isMobile}
      />

      {/* Prediction Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', 
        gap: isMobile ? '16px' : '20px', 
        marginBottom: isMobile ? '24px' : '32px' 
      }}>
        {displayForecasts.map((forecast, idx) => (
          <PredictionCard 
            key={forecast.id || idx}
            icon={forecast.icon}
            title={forecast.title}
            prediction={forecast.prediction}
            confidence={forecast.confidence}
            color={forecast.color}
            warning={forecast.warning}
            critical={forecast.critical}
          />
        ))}
      </div>

      {/* Forecast Chart */}
      <SectionLabel>30-DAY CONSUMPTION FORECAST</SectionLabel>
      <ComponentCard height="300px">
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '11px', color: '#888' }}>
              <span style={{ color: '#00ff88' }}>━━</span> Predicted &nbsp;
              <span style={{ color: '#00ff8855' }}>░░</span> Confidence Range &nbsp;
              <span style={{ color: '#666' }}>━━</span> Actual
            </div>
            <div style={{ fontSize: '11px', color: '#888' }}>
              Forecast: <span style={{ color: '#00ff88', fontWeight: '600' }}>48,200 kWh</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <GraphPlaceholder color="#00ff88" />
          </div>
        </div>
      </ComponentCard>

      {/* Prediction Details */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '16px' : '24px', marginTop: '24px' }}>
        <div>
          <SectionLabel>EQUIPMENT FAILURE RISK</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {displayRisk.map((item, idx) => (
                <RiskItem key={idx} name={item.equipment} risk={item.risk} timeframe={item.timeframe} />
              ))}
            </div>
          </ComponentCard>
        </div>

        <div>
          <SectionLabel>COST PROJECTIONS</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {displayCost.map((item, idx) => (
                <CostProjection 
                  key={idx}
                  period={item.period} 
                  amount={`$${item.amount.toLocaleString()}`} 
                  trend={item.trend} 
                  positive={item.positive} 
                />
              ))}
            </div>
          </ComponentCard>
        </div>
      </div>
    </div>
  );
};

// ============ REPORTS PAGE ============
const ReportsPage = ({ isMobile, isTablet, api, isApiConnected }) => {
  const [reports, setReports] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState(null);
  const [reportType, setReportType] = useState('Executive Summary');
  const [reportFormat, setReportFormat] = useState('PDF');
  const [downloading, setDownloading] = useState(null);
  const [downloadError, setDownloadError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!isApiConnected) {
        setLoading(false);
        return;
      }
      try {
        const [reportsData, scheduledData] = await Promise.all([
          api.getRecent(),
          api.getScheduled()
        ]);
        setReports(reportsData);
        setScheduled(scheduledData);
      } catch (error) {
        console.error('Error fetching reports:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [api, isApiConnected]);

  // Download handlers
  const handleDownloadPDF = async () => {
    setDownloading('PDF');
    setDownloadError(null);
    try {
      await downloadApi.downloadPDF(reportType, true);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      setDownloadError('Failed to download PDF. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadExcel = async () => {
    setDownloading('Excel');
    setDownloadError(null);
    try {
      await downloadApi.downloadExcel(reportType);
    } catch (error) {
      console.error('Error downloading Excel:', error);
      setDownloadError('Failed to download Excel. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadCSV = async (section = 'all') => {
    setDownloading('CSV');
    setDownloadError(null);
    try {
      await downloadApi.downloadCSV(section);
    } catch (error) {
      console.error('Error downloading CSV:', error);
      setDownloadError('Failed to download CSV. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const handleGenerateReport = async () => {
    setGenerating(true);
    setGeneratedReport(null);
    try {
      const response = await aiApi.generateReport({
        reportType,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        sections: ['Consumption Data', 'Cost Analysis', 'AI Insights'],
        format: reportFormat
      });
      
      if (response.generated && response.report) {
        setGeneratedReport(response.report);
        setReports(prev => [response.report, ...prev]);
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setGenerating(false);
    }
  };

  const displayReports = reports.length > 0 ? reports : [
    { id: 'RPT001', name: 'Weekly Summary - Dec 16', type: 'Executive', date: '2024-12-16', format: 'PDF' },
    { id: 'RPT002', name: 'November Analysis', type: 'Detailed', date: '2024-12-01', format: 'PDF' },
    { id: 'RPT003', name: 'Q3 Equipment Review', type: 'Equipment', date: '2024-10-05', format: 'Excel' }
  ];

  const displayScheduled = scheduled.length > 0 ? scheduled : [
    { id: 'SCH001', name: 'Daily Summary', frequency: 'Every day at 8 AM', recipients: 3 },
    { id: 'SCH002', name: 'Weekly Analysis', frequency: 'Every Monday at 9 AM', recipients: 5 },
    { id: 'SCH003', name: 'Monthly Executive', frequency: '1st of month', recipients: 8 }
  ];

  return (
    <div>
      <PageHeader 
        title="Reports & Export" 
        subtitle="Generate AI-powered reports and summaries"
        color="#54a0ff"
        isMobile={isMobile}
      />

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '16px' : '24px' }}>
        {/* Report Generator */}
        <div>
          <SectionLabel>🤖 AI REPORT GENERATOR</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <FormField label="Report Type">
                <select 
                  style={selectStyle}
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                >
                  <option>Executive Summary</option>
                  <option>Detailed Analysis</option>
                  <option>Anomaly Report</option>
                  <option>Equipment Health</option>
                  <option>Cost Breakdown</option>
                </select>
              </FormField>

              <FormField label="Date Range">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="date" style={inputStyle} defaultValue={new Date().toISOString().split('T')[0]} />
                  <input type="date" style={inputStyle} defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
              </FormField>

              <FormField label="Include Sections">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <Checkbox label="Consumption Data" checked />
                  <Checkbox label="Cost Analysis" checked />
                  <Checkbox label="Anomalies" checked />
                  <Checkbox label="AI Insights" checked />
                  <Checkbox label="Predictions" />
                  <Checkbox label="Equipment Status" />
                </div>
              </FormField>

              <FormField label="Export Format">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <FormatButton format="PDF" active={reportFormat === 'PDF'} onClick={() => setReportFormat('PDF')} />
                  <FormatButton format="Excel" active={reportFormat === 'Excel'} onClick={() => setReportFormat('Excel')} />
                  <FormatButton format="CSV" active={reportFormat === 'CSV'} onClick={() => setReportFormat('CSV')} />
                  <FormatButton format="Email" active={reportFormat === 'Email'} onClick={() => setReportFormat('Email')} />
                </div>
              </FormField>

              <button 
                onClick={handleGenerateReport}
                disabled={generating}
                style={{
                  padding: '14px',
                  background: generating ? 'rgba(84,160,255,0.3)' : 'linear-gradient(135deg, #54a0ff, #2196f3)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: generating ? 'wait' : 'pointer',
                  marginTop: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {generating ? '🔄 Generating with AI...' : '🤖 Generate AI Report'}
              </button>

              {/* Quick Download Section */}
              <div style={{ 
                marginTop: '16px', 
                padding: '16px', 
                background: 'rgba(255,255,255,0.03)', 
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#888', marginBottom: '12px' }}>
                  📥 QUICK DOWNLOAD
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleDownloadPDF}
                    disabled={downloading === 'PDF'}
                    style={{
                      flex: 1,
                      minWidth: '80px',
                      padding: '10px 12px',
                      background: downloading === 'PDF' ? 'rgba(255,71,87,0.2)' : 'linear-gradient(135deg, #ff4757, #ff6b7a)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: downloading === 'PDF' ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    {downloading === 'PDF' ? '⏳' : '📄'} PDF
                  </button>
                  <button
                    onClick={handleDownloadExcel}
                    disabled={downloading === 'Excel'}
                    style={{
                      flex: 1,
                      minWidth: '80px',
                      padding: '10px 12px',
                      background: downloading === 'Excel' ? 'rgba(46,204,113,0.2)' : 'linear-gradient(135deg, #2ecc71, #27ae60)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: downloading === 'Excel' ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    {downloading === 'Excel' ? '⏳' : '📊'} Excel
                  </button>
                  <button
                    onClick={() => handleDownloadCSV('all')}
                    disabled={downloading === 'CSV'}
                    style={{
                      flex: 1,
                      minWidth: '80px',
                      padding: '10px 12px',
                      background: downloading === 'CSV' ? 'rgba(52,152,219,0.2)' : 'linear-gradient(135deg, #3498db, #2980b9)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: downloading === 'CSV' ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    {downloading === 'CSV' ? '⏳' : '📋'} CSV
                  </button>
                </div>
                {downloadError && (
                  <div style={{ 
                    marginTop: '10px', 
                    padding: '8px', 
                    background: 'rgba(255,71,87,0.1)', 
                    borderRadius: '6px',
                    fontSize: '11px',
                    color: '#ff4757'
                  }}>
                    {downloadError}
                  </div>
                )}
              </div>
            </div>
          </ComponentCard>

          {/* Generated Report Preview */}
          {generatedReport && generatedReport.summary && (
            <div style={{ marginTop: '16px' }}>
              <SectionLabel>📄 GENERATED REPORT</SectionLabel>
              <ComponentCard>
                <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#fff', fontWeight: '600' }}>{generatedReport.name}</span>
                  <span style={{ 
                    padding: '4px 8px', 
                    background: 'rgba(0,255,136,0.15)', 
                    borderRadius: '4px',
                    fontSize: '10px',
                    color: '#00ff88'
                  }}>AI Generated</span>
                </div>
                
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#54a0ff', marginBottom: '6px' }}>Executive Summary</div>
                <div style={{ fontSize: '12px', color: '#ccc', marginBottom: '16px', lineHeight: 1.6 }}>
                  {generatedReport.summary.executiveSummary}
                </div>

                {generatedReport.summary.keyFindings && (
                  <>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: '#54a0ff', marginBottom: '6px' }}>Key Findings</div>
                    <ul style={{ fontSize: '12px', color: '#ccc', marginBottom: '16px', paddingLeft: '16px', lineHeight: 1.8 }}>
                      {generatedReport.summary.keyFindings.map((finding, i) => (
                        <li key={i}>{finding}</li>
                      ))}
                    </ul>
                  </>
                )}

                {generatedReport.summary.recommendations && (
                  <>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: '#00ff88', marginBottom: '6px' }}>Recommendations</div>
                    <ul style={{ fontSize: '12px', color: '#ccc', marginBottom: '16px', paddingLeft: '16px', lineHeight: 1.8 }}>
                      {generatedReport.summary.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </>
                )}

                <div style={{ fontSize: '11px', fontWeight: '600', color: '#ffc800', marginBottom: '6px' }}>Outlook</div>
                <div style={{ fontSize: '12px', color: '#ccc', lineHeight: 1.6 }}>
                  {generatedReport.summary.outlook}
                </div>
              </ComponentCard>
            </div>
          )}
        </div>

        {/* Recent Reports */}
        <div>
          <SectionLabel>RECENT REPORTS</SectionLabel>
          <ComponentCard>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {displayReports.slice(0, 5).map((report, idx) => (
                <ReportItem 
                  key={report.id || idx}
                  name={report.name} 
                  type={report.type} 
                  date={report.date} 
                  format={report.format}
                  aiGenerated={report.aiGenerated}
                />
              ))}
            </div>
          </ComponentCard>

          <div style={{ marginTop: '24px' }}>
            <SectionLabel>SCHEDULED REPORTS</SectionLabel>
            <ComponentCard>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {displayScheduled.map((schedule, idx) => (
                  <ScheduledReport 
                    key={schedule.id || idx}
                    name={schedule.name} 
                    frequency={schedule.frequency} 
                    recipients={schedule.recipients.toString()} 
                  />
                ))}
              </div>
              <button style={{
                width: '100%',
                marginTop: '16px',
                padding: '12px',
                background: 'rgba(84,160,255,0.15)',
                border: '1px solid rgba(84,160,255,0.3)',
                borderRadius: '8px',
                color: '#54a0ff',
                fontSize: '12px',
                cursor: 'pointer'
              }}>+ Schedule New Report</button>
            </ComponentCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ SETTINGS PAGE ============
const SettingsPage = ({ isMobile, isTablet }) => (
  <div>
    <PageHeader 
      title="Settings" 
      subtitle="Configure your EnergyAI system"
      color="#888"
      isMobile={isMobile}
    />

    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: isMobile ? '16px' : '24px' }}>
      {/* General Settings */}
      <div>
        <SectionLabel>GENERAL</SectionLabel>
        <ComponentCard>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SettingsItem label="Company Name" value="Acme Manufacturing" />
            <SettingsItem label="Timezone" value="UTC-5 (Eastern)" />
            <SettingsItem label="Currency" value="USD ($)" />
            <SettingsItem label="Energy Unit" value="kWh" />
            <SettingsItem label="Business Hours" value="6 AM - 10 PM" />
          </div>
        </ComponentCard>
      </div>

      {/* Alert Settings */}
      <div>
        <SectionLabel>ALERT THRESHOLDS</SectionLabel>
        <ComponentCard>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SettingsItem label="Spike Detection" value="> 200% baseline" editable />
            <SettingsItem label="Zone A Limit" value="1,500 kW" editable />
            <SettingsItem label="Zone B Limit" value="1,000 kW" editable />
            <SettingsItem label="Zone C Limit" value="500 kW" editable />
            <SettingsItem label="Zone D Limit" value="1,400 kW" editable />
          </div>
        </ComponentCard>
      </div>

      {/* Integrations */}
      <div>
        <SectionLabel>INTEGRATIONS</SectionLabel>
        <ComponentCard>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <IntegrationItem name="Slack" status="connected" />
            <IntegrationItem name="Microsoft Teams" status="available" />
            <IntegrationItem name="Email (SMTP)" status="connected" />
            <IntegrationItem name="Webhook API" status="connected" />
            <IntegrationItem name="Power BI" status="available" />
          </div>
        </ComponentCard>
      </div>
    </div>

    {/* Users & Access */}
    <div style={{ marginTop: '24px' }}>
      <SectionLabel>USERS & ACCESS</SectionLabel>
      <ComponentCard>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: '16px',
          padding: '12px 16px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '8px',
          marginBottom: '8px',
          fontSize: '10px',
          fontWeight: '600',
          color: '#888'
        }}>
          <span>USER</span>
          <span>ROLE</span>
          <span>LAST ACTIVE</span>
          <span>STATUS</span>
        </div>
        <UserRow name="John Smith" email="john@company.com" role="Admin" lastActive="Just now" status="online" />
        <UserRow name="Sarah Johnson" email="sarah@company.com" role="Manager" lastActive="2 hours ago" status="offline" />
        <UserRow name="Mike Chen" email="mike@company.com" role="Analyst" lastActive="1 day ago" status="offline" />
        <UserRow name="Emily Davis" email="emily@company.com" role="Viewer" lastActive="3 days ago" status="offline" />
      </ComponentCard>
    </div>
  </div>
);

// ============ SHARED COMPONENTS ============
const PageHeader = ({ title, subtitle, color, isMobile }) => (
  <div className="page-header" style={{ marginBottom: isMobile ? '24px' : '32px' }}>
    <h1 style={{
      fontSize: isMobile ? '22px' : '28px',
      fontWeight: '700',
      margin: '0 0 8px 0',
      color: '#fff',
      letterSpacing: '-0.5px'
    }}>{title}</h1>
    <p style={{ margin: 0, color: '#666', fontSize: isMobile ? '12px' : '14px' }}>{subtitle}</p>
    <div style={{
      width: '60px',
      height: '4px',
      background: color,
      borderRadius: '2px',
      marginTop: '16px'
    }} />
  </div>
);

const SectionLabel = ({ children }) => (
  <div style={{
    fontSize: '10px',
    fontWeight: '600',
    color: '#666',
    letterSpacing: '1px',
    marginBottom: '12px'
  }}>{children}</div>
);

const ComponentCard = ({ children, height }) => (
  <div style={{
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
    padding: '20px',
    height: height || 'auto',
    transition: 'all 0.3s ease'
  }}
  className="card-hover"
  >{children}</div>
);

const StatCard = ({ label, value, subtext, percent, color, isMobile }) => (
  <div style={{
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: isMobile ? '12px' : '16px',
    padding: isMobile ? '14px' : '20px'
  }}
  className="card-hover"
  >
    <div style={{ fontSize: isMobile ? '10px' : '11px', color: '#888', marginBottom: '8px' }}>{label}</div>
    <div style={{ fontSize: isMobile ? '18px' : '24px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>{value}</div>
    <div style={{ fontSize: isMobile ? '10px' : '11px', color: '#666', marginBottom: '12px' }}>{subtext}</div>
    <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px' }}>
      <div style={{ height: '100%', width: `${percent}%`, background: color, borderRadius: '2px', transition: 'width 0.5s ease' }} />
    </div>
  </div>
);

const GraphPlaceholder = ({ color = '#00ff88' }) => (
  <div style={{
    height: '100%',
    background: `linear-gradient(to top, ${color}15, transparent)`,
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    padding: '0 8px 8px'
  }}>
    {[40, 65, 45, 80, 55, 70, 50, 85, 60, 75, 55, 90].map((h, i) => (
      <div key={i} style={{
        width: '6%',
        height: `${h}%`,
        background: `linear-gradient(to top, ${color}, ${color}44)`,
        borderRadius: '4px 4px 0 0',
        transition: 'height 0.5s ease'
      }} />
    ))}
  </div>
);

const ConsumptionGraph = ({ data, color = '#00ff88' }) => {
  const displayData = data.length > 0 ? data : [
    { live: 1800 }, { live: 1650 }, { live: 1550 }, { live: 1900 },
    { live: 2400 }, { live: 2650 }, { live: 2800 }, { live: 2750 },
    { live: 2600 }, { live: 2450 }, { live: 2200 }, { live: 1950 }
  ];
  const maxValue = Math.max(...displayData.map(d => d.live || 0));
  
  return (
    <div style={{
      height: '100%',
      background: `linear-gradient(to top, ${color}15, transparent)`,
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-around',
      padding: '0 8px 8px'
    }}>
      {displayData.map((point, i) => {
        const height = maxValue > 0 ? (point.live / maxValue) * 100 : 50;
        return (
          <div key={i} style={{
            width: `${85 / displayData.length}%`,
            height: `${height}%`,
            background: `linear-gradient(to top, ${color}, ${color}44)`,
            borderRadius: '4px 4px 0 0',
            transition: 'height 0.5s ease',
            position: 'relative'
          }}>
            <div style={{
              position: 'absolute',
              top: '-20px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '8px',
              color: '#888',
              whiteSpace: 'nowrap',
              opacity: 0,
              transition: 'opacity 0.2s'
            }} className="bar-tooltip">
              {point.live} kW
            </div>
          </div>
        );
      })}
    </div>
  );
};

const AlertItem = ({ severity, time, text, isMobile }) => {
  const colors = { critical: '#ff4757', warning: '#ffc800', info: '#54a0ff', resolved: '#00ff88' };
  return (
    <div style={{
      padding: isMobile ? '10px' : '12px',
      background: `${colors[severity]}10`,
      border: `1px solid ${colors[severity]}30`,
      borderRadius: '10px',
      fontSize: isMobile ? '10px' : '11px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ color: colors[severity], fontWeight: '600', textTransform: 'uppercase', fontSize: '9px' }}>
          {severity}
        </span>
        <span style={{ color: '#666', fontSize: isMobile ? '9px' : '11px' }}>{time}</span>
      </div>
      <div style={{ color: '#ccc' }}>{text}</div>
    </div>
  );
};

const ZoneMini = ({ label, value, status }) => {
  const colors = { normal: '#00ff88', warning: '#ffc800', critical: '#ff4757' };
  return (
    <div style={{
      background: `${colors[status]}10`,
      border: `1px solid ${colors[status]}30`,
      borderRadius: '10px',
      padding: '12px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      <div style={{ fontSize: '10px', color: '#888' }}>{label}</div>
      <div style={{ fontSize: '16px', fontWeight: '700', color: colors[status] }}>{value}</div>
    </div>
  );
};

const QuickAction = ({ icon, label }) => (
  <button style={{
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
    color: '#ccc',
    fontSize: '12px',
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%'
  }}>
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);

const FilterSelect = ({ label, options }) => (
  <div>
    <div style={{ fontSize: '9px', color: '#666', marginBottom: '4px' }}>{label}</div>
    <select style={{
      padding: '8px 12px',
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '8px',
      color: '#fff',
      fontSize: '12px',
      minWidth: '140px'
    }}>
      {options.map((opt, i) => <option key={i}>{opt}</option>)}
    </select>
  </div>
);

const AnalyticsStat = ({ label, value, change, positive, isMobile }) => (
  <div style={{
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '12px',
    padding: isMobile ? '12px' : '16px'
  }}
  className="card-hover"
  >
    <div style={{ fontSize: isMobile ? '9px' : '10px', color: '#888', marginBottom: '6px' }}>{label}</div>
    <div style={{ fontSize: isMobile ? '16px' : '20px', fontWeight: '700', color: '#fff' }}>{value}</div>
    <div style={{ fontSize: isMobile ? '10px' : '11px', color: positive ? '#00ff88' : '#ff4757', marginTop: '4px' }}>{change}</div>
  </div>
);

const BreakdownBar = ({ label, value, amount, color, isMobile }) => (
  <div>
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      marginBottom: '6px', 
      fontSize: isMobile ? '10px' : '11px',
      flexWrap: 'wrap',
      gap: '4px'
    }}>
      <span style={{ color: '#ccc' }}>{label}</span>
      <span style={{ color: '#888' }}>{amount}</span>
    </div>
    <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
      <div style={{
        height: '100%',
        width: value,
        background: color,
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingRight: '8px',
        fontSize: '9px',
        fontWeight: '600',
        color: '#000',
        transition: 'width 0.5s ease'
      }}>{value}</div>
    </div>
  </div>
);

const AlertSummaryCard = ({ type, count, label, isMobile }) => {
  const colors = { critical: '#ff4757', warning: '#ffc800', info: '#54a0ff', resolved: '#00ff88' };
  return (
    <div style={{
      background: `${colors[type]}10`,
      border: `1px solid ${colors[type]}30`,
      borderRadius: isMobile ? '12px' : '16px',
      padding: isMobile ? '14px' : '20px',
      textAlign: 'center'
    }}
    className="card-hover"
    >
      <div style={{ fontSize: isMobile ? '24px' : '32px', fontWeight: '700', color: colors[type] }}>{count}</div>
      <div style={{ fontSize: isMobile ? '10px' : '12px', color: '#888', marginTop: '4px' }}>{label}</div>
    </div>
  );
};

const AlertRow = ({ severity, title, location, time, description }) => {
  const colors = { critical: '#ff4757', warning: '#ffc800' };
  return (
    <div style={{
      padding: '16px',
      background: `${colors[severity]}08`,
      border: `1px solid ${colors[severity]}25`,
      borderRadius: '12px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div>
          <span style={{
            padding: '4px 8px',
            background: colors[severity],
            borderRadius: '4px',
            fontSize: '9px',
            fontWeight: '600',
            color: '#fff',
            marginRight: '10px'
          }}>{severity.toUpperCase()}</span>
          <span style={{ fontSize: '13px', fontWeight: '600', color: '#fff' }}>{title}</span>
        </div>
        <span style={{ fontSize: '11px', color: '#666' }}>{time}</span>
      </div>
      <div style={{ fontSize: '11px', color: '#888', marginBottom: '6px' }}>{location}</div>
      <div style={{ fontSize: '11px', color: '#aaa' }}>{description}</div>
    </div>
  );
};

const AlertRule = ({ label, condition, active, onToggle }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    background: active ? 'rgba(255,255,255,0.03)' : 'transparent',
    borderRadius: '8px',
    opacity: active ? 1 : 0.5
  }}>
    <div>
      <div style={{ fontSize: '12px', color: '#ccc' }}>{label}</div>
      <div style={{ fontSize: '10px', color: '#666' }}>{condition}</div>
    </div>
    <button 
      onClick={onToggle}
      style={{
        width: '36px',
        height: '20px',
        background: active ? '#00ff88' : '#333',
        borderRadius: '10px',
        position: 'relative',
        border: 'none',
        cursor: 'pointer',
        padding: 0
      }}
    >
      <div style={{
        position: 'absolute',
        top: '2px',
        left: active ? '18px' : '2px',
        width: '16px',
        height: '16px',
        background: '#fff',
        borderRadius: '50%',
        transition: 'left 0.2s'
      }} />
    </button>
  </div>
);

const NotificationChannel = ({ icon, label, status, email }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '8px'
  }}>
    <span style={{ fontSize: '18px' }}>{icon}</span>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: '12px', color: '#fff' }}>{label}</div>
      <div style={{ fontSize: '10px', color: '#666' }}>{email}</div>
    </div>
    <span style={{ fontSize: '10px', color: '#00ff88' }}>{status}</span>
  </div>
);

const MapTool = ({ icon, label, active }) => (
  <button style={{
    padding: '6px 12px',
    background: active ? 'rgba(0,212,255,0.2)' : 'rgba(255,255,255,0.03)',
    border: active ? '1px solid rgba(0,212,255,0.4)' : '1px solid rgba(255,255,255,0.08)',
    borderRadius: '6px',
    color: active ? '#00d4ff' : '#888',
    fontSize: '11px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  }}>
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);

const ZoneBlock = ({ label, sublabel, status, size, highlight }) => {
  const colors = { normal: '#00d4ff', warning: '#ffc800', critical: '#ff4757', empty: 'transparent' };
  const spans = { small: 1, medium: 1, large: 2, xlarge: 2 };
  
  if (status === 'empty') return <div />;
  
  return (
    <div style={{
      gridColumn: `span ${spans[size] || 1}`,
      background: highlight ? `${colors[status]}20` : `${colors[status]}10`,
      border: `1px solid ${colors[status]}${highlight ? '60' : '30'}`,
      borderRadius: '8px',
      padding: '12px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      animation: highlight ? 'pulse 2s infinite' : 'none'
    }}>
      {label && <div style={{ fontSize: '12px', fontWeight: '600', color: colors[status] }}>{label}</div>}
      {sublabel && <div style={{ fontSize: '9px', color: '#888', marginTop: '2px' }}>{sublabel}</div>}
    </div>
  );
};

const ZoneDetailStat = ({ label, value }) => (
  <div style={{
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '8px',
    padding: '12px'
  }}>
    <div style={{ fontSize: '10px', color: '#888', marginBottom: '4px' }}>{label}</div>
    <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff' }}>{value}</div>
  </div>
);

const ZoneEquipment = ({ name, power, status }) => {
  const colors = { normal: '#00ff88', warning: '#ffc800', critical: '#ff4757' };
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 12px',
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '8px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colors[status] }} />
        <span style={{ fontSize: '12px', color: '#ccc' }}>{name}</span>
      </div>
      <span style={{ fontSize: '11px', color: '#888' }}>{power}</span>
    </div>
  );
};

const EquipmentStat = ({ label, value, icon, color = '#fff' }) => (
  <div style={{
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '12px',
    padding: '16px',
    textAlign: 'center'
  }}>
    <div style={{ fontSize: '20px', marginBottom: '8px' }}>{icon}</div>
    <div style={{ fontSize: '24px', fontWeight: '700', color }}>{value}</div>
    <div style={{ fontSize: '10px', color: '#888', marginTop: '4px' }}>{label}</div>
  </div>
);

const EquipmentRow = ({ name, zone, power, health, status, isMobile, onView }) => {
  const colors = { normal: '#00ff88', warning: '#ffc800', critical: '#ff4757' };
  
  if (isMobile) {
    return (
      <div style={{
        padding: '14px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#fff', fontWeight: '500', fontSize: '13px' }}>{name}</span>
          <span style={{
            padding: '4px 8px',
            background: `${colors[status]}20`,
            borderRadius: '4px',
            color: colors[status],
            fontSize: '10px',
            fontWeight: '600',
            textTransform: 'uppercase'
          }}>{status}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#888' }}>
          <span>{zone}</span>
          <span>{power}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
            <div style={{ width: `${health}%`, height: '100%', background: colors[status], borderRadius: '3px', transition: 'width 0.3s' }} />
          </div>
          <span style={{ color: colors[status], fontSize: '11px' }}>{health}%</span>
        </div>
        <button onClick={onView} style={{ ...actionBtnStyle, width: '100%', marginTop: '4px' }}>View Details</button>
      </div>
    );
  }
  
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
      gap: '16px',
      padding: '14px 16px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      alignItems: 'center',
      fontSize: '12px'
    }}>
      <span style={{ color: '#fff', fontWeight: '500' }}>{name}</span>
      <span style={{ color: '#888' }}>{zone}</span>
      <span style={{ color: '#888' }}>{power}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '50px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
          <div style={{ width: `${health}%`, height: '100%', background: colors[status], borderRadius: '3px', transition: 'width 0.3s' }} />
        </div>
        <span style={{ color: colors[status], fontSize: '11px' }}>{health}%</span>
      </div>
      <span style={{
        padding: '4px 8px',
        background: `${colors[status]}20`,
        borderRadius: '4px',
        color: colors[status],
        fontSize: '10px',
        fontWeight: '600',
        textTransform: 'uppercase',
        textAlign: 'center'
      }}>{status}</span>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={onView} style={{ ...actionBtnStyle }}>View</button>
        <button style={{ ...actionBtnStyle }}>Edit</button>
      </div>
    </div>
  );
};

const actionBtnStyle = {
  padding: '6px 10px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '6px',
  color: '#888',
  fontSize: '10px',
  cursor: 'pointer'
};

const PredictionCard = ({ icon, title, prediction, confidence, color, warning, critical }) => (
  <div style={{
    background: `${color}08`,
    border: `1px solid ${color}30`,
    borderRadius: '16px',
    padding: '24px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
      <div style={{
        width: '44px',
        height: '44px',
        background: `${color}20`,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '22px'
      }}>{icon}</div>
      <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff' }}>{title}</div>
    </div>
    <div style={{ fontSize: '13px', color: '#ccc', lineHeight: 1.6, marginBottom: '16px' }}>
      {prediction}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
        <div style={{ width: `${confidence}%`, height: '100%', background: color, borderRadius: '3px' }} />
      </div>
      <span style={{ fontSize: '11px', color }}>{confidence}% confidence</span>
    </div>
  </div>
);

const RiskItem = ({ name, risk, timeframe }) => {
  const color = risk > 70 ? '#ff4757' : risk > 40 ? '#ffc800' : '#00ff88';
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px',
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '10px'
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '12px', color: '#fff' }}>{name}</div>
        <div style={{ fontSize: '10px', color: '#666' }}>Failure risk: {timeframe}</div>
      </div>
      <div style={{
        padding: '6px 12px',
        background: `${color}20`,
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: '600',
        color
      }}>{risk}%</div>
    </div>
  );
};

const CostProjection = ({ period, amount, trend, positive }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '10px'
  }}>
    <div style={{ fontSize: '12px', color: '#888' }}>{period}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <span style={{ fontSize: '14px', fontWeight: '600', color: '#fff' }}>{amount}</span>
      <span style={{ fontSize: '11px', color: positive ? '#00ff88' : '#ff4757' }}>{trend}</span>
    </div>
  </div>
);

const FormField = ({ label, children }) => (
  <div>
    <div style={{ fontSize: '11px', color: '#888', marginBottom: '6px' }}>{label}</div>
    {children}
  </div>
);

const selectStyle = {
  width: '100%',
  padding: '10px 12px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '12px'
};

const inputStyle = {
  flex: 1,
  padding: '10px 12px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '12px'
};

const Checkbox = ({ label, checked }) => (
  <label style={{
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 10px',
    background: checked ? 'rgba(84,160,255,0.15)' : 'rgba(255,255,255,0.03)',
    border: checked ? '1px solid rgba(84,160,255,0.3)' : '1px solid rgba(255,255,255,0.08)',
    borderRadius: '6px',
    fontSize: '11px',
    color: checked ? '#54a0ff' : '#888',
    cursor: 'pointer'
  }}>
    <input type="checkbox" defaultChecked={checked} style={{ display: 'none' }} />
    {checked ? '✓' : '○'} {label}
  </label>
);

const FormatButton = ({ format, active, onClick }) => (
  <button 
    onClick={onClick}
    style={{
      padding: '8px 16px',
      background: active ? '#54a0ff' : 'rgba(255,255,255,0.05)',
      border: active ? 'none' : '1px solid rgba(255,255,255,0.1)',
      borderRadius: '8px',
      color: active ? '#fff' : '#888',
      fontSize: '11px',
      fontWeight: '600',
      cursor: 'pointer'
    }}
  >{format}</button>
);

const ReportItem = ({ name, type, date, format, aiGenerated, onDownload }) => {
  const [downloading, setDownloading] = useState(false);
  
  const handleDownload = async () => {
    setDownloading(true);
    try {
      if (onDownload) {
        await onDownload(format);
      } else {
        // Default download behavior based on format
        if (format === 'PDF') {
          await downloadApi.downloadPDF(type);
        } else if (format === 'Excel') {
          await downloadApi.downloadExcel(type);
        } else {
          await downloadApi.downloadCSV('all');
        }
      }
    } catch (error) {
      console.error('Download error:', error);
    } finally {
      setDownloading(false);
    }
  };
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px',
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '10px'
    }}>
      <div>
        <div style={{ fontSize: '12px', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {name}
          {aiGenerated && <span style={{ fontSize: '10px', color: '#00ff88' }}>🤖</span>}
        </div>
        <div style={{ fontSize: '10px', color: '#666' }}>{type} • {date}</div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <span style={{
          padding: '4px 8px',
          background: 'rgba(84,160,255,0.15)',
          borderRadius: '4px',
          fontSize: '10px',
          color: '#54a0ff'
        }}>{format}</span>
        <button 
          onClick={handleDownload}
          disabled={downloading}
          style={{ 
            ...actionBtnStyle,
            cursor: downloading ? 'wait' : 'pointer',
            opacity: downloading ? 0.6 : 1
          }}
        >
          {downloading ? '...' : 'Download'}
        </button>
      </div>
    </div>
  );
};

const ScheduledReport = ({ name, frequency, recipients }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '10px'
  }}>
    <div>
      <div style={{ fontSize: '12px', color: '#fff' }}>{name}</div>
      <div style={{ fontSize: '10px', color: '#666' }}>{frequency}</div>
    </div>
    <span style={{ fontSize: '10px', color: '#888' }}>{recipients} recipients</span>
  </div>
);

const SettingsItem = ({ label, value, editable }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '8px'
  }}>
    <span style={{ fontSize: '12px', color: '#888' }}>{label}</span>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ fontSize: '12px', color: '#fff' }}>{value}</span>
      {editable && <span style={{ fontSize: '10px', color: '#54a0ff', cursor: 'pointer' }}>Edit</span>}
    </div>
  </div>
);

const IntegrationItem = ({ name, status }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '10px'
  }}>
    <span style={{ fontSize: '12px', color: '#fff' }}>{name}</span>
    <span style={{
      padding: '4px 10px',
      background: status === 'connected' ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)',
      borderRadius: '100px',
      fontSize: '10px',
      color: status === 'connected' ? '#00ff88' : '#888'
    }}>{status === 'connected' ? '✓ Connected' : 'Available'}</span>
  </div>
);

const UserRow = ({ name, email, role, lastActive, status }) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    gap: '16px',
    padding: '14px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    alignItems: 'center'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{
        width: '36px',
        height: '36px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        color: '#888'
      }}>{name.charAt(0)}</div>
      <div>
        <div style={{ fontSize: '12px', color: '#fff' }}>{name}</div>
        <div style={{ fontSize: '10px', color: '#666' }}>{email}</div>
      </div>
    </div>
    <span style={{ fontSize: '12px', color: '#888' }}>{role}</span>
    <span style={{ fontSize: '11px', color: '#666' }}>{lastActive}</span>
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        background: status === 'online' ? '#00ff88' : '#666'
      }} />
      <span style={{ fontSize: '11px', color: status === 'online' ? '#00ff88' : '#666' }}>
        {status === 'online' ? 'Online' : 'Offline'}
      </span>
    </div>
  </div>
);

export default EnergyAppPages;
