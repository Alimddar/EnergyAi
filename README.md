# EnergyAI Dashboard

An AI-powered industrial energy monitoring and management system built with React and FastAPI.

## Features

- 📊 **Real-time Dashboard** - Monitor energy consumption, costs, and efficiency metrics
- 🤖 **AI-Powered Insights** - Get intelligent analysis using Google Gemini AI
- 🚨 **Alert Management** - Track and manage energy alerts across zones
- 🏭 **Zone Monitoring** - Monitor different facility zones and their performance
- ⚙️ **Equipment Health** - Track equipment status and maintenance needs
- 📈 **Analytics** - Detailed energy consumption analytics and trends
- 🔮 **Predictions** - AI-powered energy forecasting
- 📄 **Report Generation** - Generate PDF, Excel, and CSV reports with AI summaries
- 💬 **AI Chat Assistant** - Ask questions about your energy data

## Tech Stack

- **Frontend**: React 18, CSS-in-JS
- **Backend**: FastAPI, Python 3.11+
- **AI**: Google Gemini 2.5 Flash
- **Reports**: ReportLab (PDF), OpenPyXL (Excel)

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Alimddar/EnergyAi.git
cd EnergyAi
```

2. Install frontend dependencies:
```bash
npm install
```

3. Set up the backend:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

4. Start the application:
```bash
# Using the start script
chmod +x start.sh
./start.sh

# Or manually:
# Terminal 1 - Backend
cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000

# Terminal 2 - Frontend
npm start
```

5. Open http://localhost:3000 in your browser

## API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/insight` - Get AI insight
- `GET /api/dashboard/consumption` - Get consumption data

### AI Endpoints
- `GET /api/ai/insight` - Generate AI energy insight
- `GET /api/ai/full-analysis` - Get comprehensive AI analysis
- `POST /api/ai/chat` - Chat with AI about energy data
- `POST /api/ai/generate-report` - Generate AI-powered report

### Downloads
- `GET /api/download/pdf` - Download PDF report
- `GET /api/download/excel` - Download Excel report
- `GET /api/download/csv` - Download CSV export

### Other
- `GET /api/alerts/active` - Get active alerts
- `GET /api/zones/list` - Get zones list
- `GET /api/equipment/list` - Get equipment list

## Screenshots

The dashboard provides:
- Real-time energy metrics
- AI-generated insights
- Interactive charts
- Alert notifications
- Quick action buttons

## License

MIT License

## Author

**Alimddar** - [GitHub](https://github.com/Alimddar)
