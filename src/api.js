// API configuration and helper functions
const API_BASE_URL = 'http://localhost:8000/api';

// Generic fetch wrapper with error handling
async function fetchApi(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error for ${endpoint}:`, error);
    throw error;
  }
}

// ============ DASHBOARD API ============
export const dashboardApi = {
  getAll: () => fetchApi('/dashboard'),
  getStats: () => fetchApi('/dashboard/stats'),
  getConsumption: () => fetchApi('/dashboard/consumption'),
  getInsight: () => fetchApi('/dashboard/insight'),
};

// ============ ALERTS API ============
export const alertsApi = {
  getAll: () => fetchApi('/alerts'),
  getActive: () => fetchApi('/alerts/active'),
  getSummary: () => fetchApi('/alerts/summary'),
  getRules: () => fetchApi('/alerts/rules'),
  updateRule: (ruleId, active) => 
    fetchApi(`/alerts/rules/${ruleId}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }),
  getChannels: () => fetchApi('/alerts/channels'),
  acknowledge: (alertId) => 
    fetchApi(`/alerts/${alertId}/acknowledge`, { method: 'POST' }),
};

// ============ ZONES API ============
export const zonesApi = {
  getAll: () => fetchApi('/zones'),
  getList: () => fetchApi('/zones/list'),
  getDetail: (zoneId) => fetchApi(`/zones/${zoneId}`),
  getFloorPlan: () => fetchApi('/zones/floorplan'),
};

// ============ EQUIPMENT API ============
export const equipmentApi = {
  getAll: () => fetchApi('/equipment'),
  getList: () => fetchApi('/equipment/list'),
  getSummary: () => fetchApi('/equipment/summary'),
  getDetail: (equipmentId) => fetchApi(`/equipment/${equipmentId}`),
};

// ============ ANALYTICS API ============
export const analyticsApi = {
  getAll: () => fetchApi('/analytics'),
  getCurrent: () => fetchApi('/analytics/current'),
  getComparison: () => fetchApi('/analytics/comparison'),
  getZoneBreakdown: () => fetchApi('/analytics/breakdown/zone'),
  getTimeBreakdown: () => fetchApi('/analytics/breakdown/time'),
};

// ============ PREDICTIONS API ============
export const predictionsApi = {
  getAll: () => fetchApi('/predictions'),
  getForecasts: () => fetchApi('/predictions/forecasts'),
  getEquipmentRisk: () => fetchApi('/predictions/equipment-risk'),
  getCostProjections: () => fetchApi('/predictions/cost'),
  getForecastData: () => fetchApi('/predictions/forecast-data'),
};

// ============ REPORTS API ============
export const reportsApi = {
  getAll: () => fetchApi('/reports'),
  getRecent: () => fetchApi('/reports/recent'),
  getScheduled: () => fetchApi('/reports/scheduled'),
  generate: (reportData) => 
    fetchApi('/reports/generate', {
      method: 'POST',
      body: JSON.stringify(reportData),
    }),
  schedule: (scheduleData) => 
    fetchApi('/reports/schedule', {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    }),
};

// ============ SETTINGS API ============
export const settingsApi = {
  getAll: () => fetchApi('/settings'),
  getGeneral: () => fetchApi('/settings/general'),
  getThresholds: () => fetchApi('/settings/thresholds'),
  updateThreshold: (key, value) => 
    fetchApi(`/settings/thresholds/${key}`, {
      method: 'PATCH',
      body: JSON.stringify({ value }),
    }),
  getIntegrations: () => fetchApi('/settings/integrations'),
  getUsers: () => fetchApi('/settings/users'),
  updateUser: (userId, userData) => 
    fetchApi(`/settings/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(userData),
    }),
};

// ============ HEALTH CHECK ============
export const healthApi = {
  check: () => fetchApi('/health'),
};

// ============ AI API ============
export const aiApi = {
  getStatus: () => fetchApi('/ai/status'),
  getInsight: () => fetchApi('/ai/insight'),
  getAlertsAnalysis: () => fetchApi('/ai/alerts-analysis'),
  getZonesAnalysis: () => fetchApi('/ai/zones-analysis'),
  getEquipmentReport: () => fetchApi('/ai/equipment-report'),
  getPredictionAnalysis: () => fetchApi('/ai/prediction-analysis'),
  getFullAnalysis: () => fetchApi('/ai/full-analysis'),
  generateReport: (reportData) => 
    fetchApi('/ai/generate-report', {
      method: 'POST',
      body: JSON.stringify(reportData),
    }),
  chat: (question) => 
    fetchApi('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),
};

// ============ DOWNLOAD API ============
export const downloadApi = {
  getStatus: () => fetchApi('/download/status'),
  
  downloadPDF: async (reportType = 'Executive Summary', includeAI = true) => {
    const response = await fetch(
      `${API_BASE_URL}/download/pdf?report_type=${encodeURIComponent(reportType)}&include_ai=${includeAI}`
    );
    if (!response.ok) throw new Error('Failed to download PDF');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EnergyAI_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    return true;
  },
  
  downloadExcel: async (reportType = 'Executive Summary') => {
    const response = await fetch(
      `${API_BASE_URL}/download/excel?report_type=${encodeURIComponent(reportType)}`
    );
    if (!response.ok) throw new Error('Failed to download Excel');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EnergyAI_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    return true;
  },
  
  downloadCSV: async (section = 'all') => {
    const response = await fetch(
      `${API_BASE_URL}/download/csv?section=${encodeURIComponent(section)}`
    );
    if (!response.ok) throw new Error('Failed to download CSV');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EnergyAI_Report_${section}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    return true;
  },
};

export default {
  dashboard: dashboardApi,
  alerts: alertsApi,
  zones: zonesApi,
  equipment: equipmentApi,
  analytics: analyticsApi,
  predictions: predictionsApi,
  reports: reportsApi,
  settings: settingsApi,
  health: healthApi,
  ai: aiApi,
  download: downloadApi,
};

