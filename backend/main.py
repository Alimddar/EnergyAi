from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import json
import os
import io

# Import AI service
try:
    from ai_service import (
        generate_energy_insight,
        generate_alert_analysis,
        generate_zone_analysis,
        generate_equipment_health_report,
        generate_report_summary,
        generate_prediction_analysis,
        chat_with_energy_data
    )
    AI_ENABLED = True
except ImportError as e:
    print(f"AI service not available: {e}")
    AI_ENABLED = False

# Import report generator
try:
    from report_generator import (
        generate_pdf_report,
        generate_excel_report,
        generate_csv_report
    )
    REPORTS_ENABLED = True
except ImportError as e:
    print(f"Report generator not available: {e}")
    REPORTS_ENABLED = False

app = FastAPI(title="EnergyAI API", version="1.0.0")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database path
DB_PATH = os.path.join(os.path.dirname(__file__), "database.json")

def load_db():
    """Load JSON database"""
    with open(DB_PATH, "r") as f:
        return json.load(f)

def save_db(data):
    """Save JSON database"""
    with open(DB_PATH, "w") as f:
        json.dump(data, f, indent=2)

# ============ PYDANTIC MODELS ============

class AlertRuleUpdate(BaseModel):
    active: bool

class ThresholdUpdate(BaseModel):
    value: str | int

class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None

class ReportRequest(BaseModel):
    reportType: str
    startDate: str
    endDate: str
    sections: List[str]
    format: str

class ScheduledReportRequest(BaseModel):
    name: str
    frequency: str
    recipients: int

# ============ DASHBOARD ENDPOINTS ============

@app.get("/api/dashboard")
def get_dashboard():
    """Get all dashboard data"""
    db = load_db()
    return db["dashboard"]

@app.get("/api/dashboard/stats")
def get_dashboard_stats():
    """Get dashboard statistics"""
    db = load_db()
    return db["dashboard"]["stats"]

@app.get("/api/dashboard/consumption")
def get_consumption_data():
    """Get real-time consumption data"""
    db = load_db()
    return db["dashboard"]["consumptionData"]

@app.get("/api/dashboard/insight")
def get_ai_insight():
    """Get AI insight"""
    db = load_db()
    return db["dashboard"]["aiInsight"]

# ============ ALERTS ENDPOINTS ============

@app.get("/api/alerts")
def get_alerts():
    """Get all alerts data"""
    db = load_db()
    return db["alerts"]

@app.get("/api/alerts/active")
def get_active_alerts():
    """Get active alerts"""
    db = load_db()
    return db["alerts"]["active"]

@app.get("/api/alerts/summary")
def get_alerts_summary():
    """Get alerts summary counts"""
    db = load_db()
    return db["alerts"]["summary"]

@app.get("/api/alerts/rules")
def get_alert_rules():
    """Get alert rules"""
    db = load_db()
    return db["alerts"]["rules"]

@app.patch("/api/alerts/rules/{rule_id}")
def update_alert_rule(rule_id: str, update: AlertRuleUpdate):
    """Toggle alert rule active state"""
    db = load_db()
    for rule in db["alerts"]["rules"]:
        if rule["id"] == rule_id:
            rule["active"] = update.active
            save_db(db)
            return rule
    raise HTTPException(status_code=404, detail="Rule not found")

@app.get("/api/alerts/channels")
def get_notification_channels():
    """Get notification channels"""
    db = load_db()
    return db["alerts"]["notificationChannels"]

@app.post("/api/alerts/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: str):
    """Acknowledge an alert"""
    db = load_db()
    for alert in db["alerts"]["active"]:
        if alert["id"] == alert_id:
            alert["acknowledged"] = True
            alert["acknowledgedAt"] = datetime.now().isoformat()
            save_db(db)
            return {"message": "Alert acknowledged", "alert": alert}
    raise HTTPException(status_code=404, detail="Alert not found")

# ============ ZONES ENDPOINTS ============

@app.get("/api/zones")
def get_zones():
    """Get all zones data"""
    db = load_db()
    return db["zones"]

@app.get("/api/zones/list")
def get_zones_list():
    """Get zones list"""
    db = load_db()
    return db["zones"]["list"]

@app.get("/api/zones/{zone_id}")
def get_zone_detail(zone_id: str):
    """Get specific zone details"""
    db = load_db()
    for zone in db["zones"]["list"]:
        if zone["id"] == zone_id:
            # Add equipment details
            equipment_list = []
            for eq_id in zone.get("equipment", []):
                for eq in db["equipment"]["list"]:
                    if eq["id"] == eq_id:
                        equipment_list.append(eq)
            zone["equipmentDetails"] = equipment_list
            return zone
    raise HTTPException(status_code=404, detail="Zone not found")

@app.get("/api/zones/floorplan")
def get_floor_plan():
    """Get floor plan data"""
    db = load_db()
    return db["zones"]["floorPlan"]

# ============ EQUIPMENT ENDPOINTS ============

@app.get("/api/equipment")
def get_equipment():
    """Get all equipment data"""
    db = load_db()
    return db["equipment"]

@app.get("/api/equipment/list")
def get_equipment_list():
    """Get equipment list"""
    db = load_db()
    return db["equipment"]["list"]

@app.get("/api/equipment/summary")
def get_equipment_summary():
    """Get equipment summary"""
    db = load_db()
    return db["equipment"]["summary"]

@app.get("/api/equipment/{equipment_id}")
def get_equipment_detail(equipment_id: str):
    """Get specific equipment details"""
    db = load_db()
    for eq in db["equipment"]["list"]:
        if eq["id"] == equipment_id:
            return eq
    raise HTTPException(status_code=404, detail="Equipment not found")

# ============ ANALYTICS ENDPOINTS ============

@app.get("/api/analytics")
def get_analytics():
    """Get all analytics data"""
    db = load_db()
    return db["analytics"]

@app.get("/api/analytics/current")
def get_current_period():
    """Get current period analytics"""
    db = load_db()
    return db["analytics"]["currentPeriod"]

@app.get("/api/analytics/comparison")
def get_comparison_data():
    """Get comparison chart data"""
    db = load_db()
    return {
        "currentPeriod": db["analytics"]["currentPeriod"],
        "previousPeriod": db["analytics"]["previousPeriod"],
        "chartData": db["analytics"]["comparisonData"]
    }

@app.get("/api/analytics/breakdown/zone")
def get_zone_breakdown():
    """Get consumption breakdown by zone"""
    db = load_db()
    return db["analytics"]["byZone"]

@app.get("/api/analytics/breakdown/time")
def get_time_breakdown():
    """Get consumption breakdown by time"""
    db = load_db()
    return db["analytics"]["byTime"]

# ============ PREDICTIONS ENDPOINTS ============

@app.get("/api/predictions")
def get_predictions():
    """Get all predictions data"""
    db = load_db()
    return db["predictions"]

@app.get("/api/predictions/forecasts")
def get_forecasts():
    """Get AI forecasts"""
    db = load_db()
    return db["predictions"]["forecasts"]

@app.get("/api/predictions/equipment-risk")
def get_equipment_risk():
    """Get equipment failure risk predictions"""
    db = load_db()
    return db["predictions"]["equipmentRisk"]

@app.get("/api/predictions/cost")
def get_cost_projections():
    """Get cost projections"""
    db = load_db()
    return db["predictions"]["costProjections"]

@app.get("/api/predictions/forecast-data")
def get_forecast_chart_data():
    """Get forecast chart data"""
    db = load_db()
    return db["predictions"]["forecastData"]

# ============ REPORTS ENDPOINTS ============

@app.get("/api/reports")
def get_reports():
    """Get all reports data"""
    db = load_db()
    return db["reports"]

@app.get("/api/reports/recent")
def get_recent_reports():
    """Get recent reports"""
    db = load_db()
    return db["reports"]["recent"]

@app.get("/api/reports/scheduled")
def get_scheduled_reports():
    """Get scheduled reports"""
    db = load_db()
    return db["reports"]["scheduled"]

@app.post("/api/reports/generate")
def generate_report(request: ReportRequest):
    """Generate a new report"""
    db = load_db()
    new_report = {
        "id": f"RPT{len(db['reports']['recent']) + 1:03d}",
        "name": f"{request.reportType} - {datetime.now().strftime('%b %d')}",
        "type": request.reportType.split()[0],
        "date": datetime.now().strftime("%Y-%m-%d"),
        "format": request.format
    }
    db["reports"]["recent"].insert(0, new_report)
    save_db(db)
    return {"message": "Report generated successfully", "report": new_report}

@app.post("/api/reports/schedule")
def schedule_report(request: ScheduledReportRequest):
    """Schedule a new report"""
    db = load_db()
    new_schedule = {
        "id": f"SCH{len(db['reports']['scheduled']) + 1:03d}",
        "name": request.name,
        "frequency": request.frequency,
        "recipients": request.recipients,
        "active": True
    }
    db["reports"]["scheduled"].append(new_schedule)
    save_db(db)
    return {"message": "Report scheduled successfully", "schedule": new_schedule}

# ============ SETTINGS ENDPOINTS ============

@app.get("/api/settings")
def get_settings():
    """Get all settings"""
    db = load_db()
    return db["settings"]

@app.get("/api/settings/general")
def get_general_settings():
    """Get general settings"""
    db = load_db()
    return db["settings"]["general"]

@app.get("/api/settings/thresholds")
def get_thresholds():
    """Get alert thresholds"""
    db = load_db()
    return db["settings"]["thresholds"]

@app.patch("/api/settings/thresholds/{threshold_key}")
def update_threshold(threshold_key: str, update: ThresholdUpdate):
    """Update a threshold setting"""
    db = load_db()
    if threshold_key in db["settings"]["thresholds"]:
        db["settings"]["thresholds"][threshold_key] = update.value
        save_db(db)
        return {"message": "Threshold updated", "key": threshold_key, "value": update.value}
    raise HTTPException(status_code=404, detail="Threshold not found")

@app.get("/api/settings/integrations")
def get_integrations():
    """Get integrations"""
    db = load_db()
    return db["settings"]["integrations"]

@app.get("/api/settings/users")
def get_users():
    """Get users list"""
    db = load_db()
    return db["settings"]["users"]

@app.patch("/api/settings/users/{user_id}")
def update_user(user_id: str, update: UserUpdate):
    """Update user details"""
    db = load_db()
    for user in db["settings"]["users"]:
        if user["id"] == user_id:
            if update.name:
                user["name"] = update.name
            if update.role:
                user["role"] = update.role
            save_db(db)
            return user
    raise HTTPException(status_code=404, detail="User not found")

# ============ HEALTH CHECK ============

@app.get("/api/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat(), "ai_enabled": AI_ENABLED}

# ============ AI ENDPOINTS ============

class ChatRequest(BaseModel):
    question: str

class AnalysisRequest(BaseModel):
    analysisType: str

@app.get("/api/ai/status")
def ai_status():
    """Check if AI service is available"""
    return {"enabled": AI_ENABLED, "model": "gemini-1.5-flash" if AI_ENABLED else None}

@app.get("/api/ai/insight")
def get_ai_insight():
    """Generate AI insight based on current dashboard data"""
    if not AI_ENABLED:
        return {"insight": "AI service is not available. Please check API configuration.", "generated": False}
    
    db = load_db()
    stats = db["dashboard"]["stats"]
    
    try:
        insight = generate_energy_insight(stats)
        # Update the database with the new insight
        db["dashboard"]["aiInsight"] = {
            "message": insight,
            "timestamp": datetime.now().isoformat(),
            "generated": True
        }
        save_db(db)
        return {"insight": insight, "generated": True, "timestamp": datetime.now().isoformat()}
    except Exception as e:
        return {"insight": f"Error generating insight: {str(e)}", "generated": False}

@app.get("/api/ai/alerts-analysis")
def get_alerts_analysis():
    """Generate AI analysis of current alerts"""
    if not AI_ENABLED:
        return {"analysis": "AI service is not available.", "generated": False}
    
    db = load_db()
    alerts = db["alerts"]["active"]
    
    try:
        analysis = generate_alert_analysis(alerts)
        return {"analysis": analysis, "generated": True, "alertCount": len(alerts)}
    except Exception as e:
        return {"analysis": f"Error analyzing alerts: {str(e)}", "generated": False}

@app.get("/api/ai/zones-analysis")
def get_zones_analysis():
    """Generate AI analysis of zone consumption"""
    if not AI_ENABLED:
        return {"analysis": "AI service is not available.", "generated": False}
    
    db = load_db()
    zones = db["zones"]["list"]
    
    try:
        analysis = generate_zone_analysis(zones)
        return {"analysis": analysis, "generated": True, "zoneCount": len(zones)}
    except Exception as e:
        return {"analysis": f"Error analyzing zones: {str(e)}", "generated": False}

@app.get("/api/ai/equipment-report")
def get_equipment_report():
    """Generate AI equipment health report"""
    if not AI_ENABLED:
        return {"report": "AI service is not available.", "generated": False}
    
    db = load_db()
    equipment = db["equipment"]["list"]
    
    try:
        report = generate_equipment_health_report(equipment)
        return {"report": report, "generated": True, "equipmentCount": len(equipment)}
    except Exception as e:
        return {"report": f"Error generating report: {str(e)}", "generated": False}

@app.get("/api/ai/prediction-analysis")
def get_prediction_analysis():
    """Generate AI analysis of predictions"""
    if not AI_ENABLED:
        return {"analysis": "AI service is not available.", "generated": False}
    
    db = load_db()
    predictions = db["predictions"]
    
    try:
        analysis = generate_prediction_analysis(predictions)
        return {"analysis": analysis, "generated": True}
    except Exception as e:
        return {"analysis": f"Error analyzing predictions: {str(e)}", "generated": False}

@app.post("/api/ai/generate-report")
def generate_ai_report(request: ReportRequest):
    """Generate an AI-powered report"""
    if not AI_ENABLED:
        return {"error": "AI service is not available.", "generated": False}
    
    db = load_db()
    
    try:
        # Generate AI summary
        summary = generate_report_summary(request.reportType, db)
        
        # Create report record
        new_report = {
            "id": f"RPT{len(db['reports']['recent']) + 1:03d}",
            "name": f"{request.reportType} - {datetime.now().strftime('%b %d')}",
            "type": request.reportType.split()[0] if request.reportType else "General",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "format": request.format,
            "aiGenerated": True,
            "summary": summary
        }
        
        # Save to database
        db["reports"]["recent"].insert(0, new_report)
        save_db(db)
        
        return {
            "message": "Report generated successfully",
            "report": new_report,
            "generated": True
        }
    except Exception as e:
        return {"error": f"Error generating report: {str(e)}", "generated": False}

@app.post("/api/ai/chat")
def chat_with_ai(request: ChatRequest):
    """Chat with AI about energy data"""
    if not AI_ENABLED:
        return {"response": "AI service is not available. Please check API configuration.", "generated": False}
    
    db = load_db()
    
    # Build context from database
    context = {
        "stats": db["dashboard"]["stats"],
        "alertCount": db["alerts"]["summary"]["critical"] + db["alerts"]["summary"]["warning"],
        "zones": db["zones"]["list"],
        "equipment": db["equipment"]["list"]
    }
    
    try:
        response = chat_with_energy_data(request.question, context)
        return {"response": response, "generated": True, "timestamp": datetime.now().isoformat()}
    except Exception as e:
        return {"response": f"Error processing question: {str(e)}", "generated": False}

@app.get("/api/ai/full-analysis")
def get_full_analysis():
    """Get comprehensive AI analysis of all systems"""
    if not AI_ENABLED:
        return {"error": "AI service is not available.", "analyses": {}}
    
    db = load_db()
    
    analyses = {}
    
    try:
        # Energy insight
        analyses["energyInsight"] = generate_energy_insight(db["dashboard"]["stats"])
    except:
        analyses["energyInsight"] = "Unable to generate energy insight."
    
    try:
        # Alerts analysis
        analyses["alertsAnalysis"] = generate_alert_analysis(db["alerts"]["active"])
    except:
        analyses["alertsAnalysis"] = "Unable to analyze alerts."
    
    try:
        # Zone analysis
        analyses["zonesAnalysis"] = generate_zone_analysis(db["zones"]["list"])
    except:
        analyses["zonesAnalysis"] = "Unable to analyze zones."
    
    try:
        # Equipment report
        analyses["equipmentReport"] = generate_equipment_health_report(db["equipment"]["list"])
    except:
        analyses["equipmentReport"] = "Unable to generate equipment report."
    
    try:
        # Prediction analysis
        analyses["predictionAnalysis"] = generate_prediction_analysis(db["predictions"])
    except:
        analyses["predictionAnalysis"] = "Unable to analyze predictions."
    
    return {
        "analyses": analyses,
        "generated": True,
        "timestamp": datetime.now().isoformat()
    }

# ============ DOWNLOAD ENDPOINTS ============

class DownloadRequest(BaseModel):
    reportType: str = "Executive Summary"
    sections: List[str] = ["all"]
    includeAI: bool = True

@app.get("/api/download/pdf")
def download_pdf_report(report_type: str = "Executive Summary", include_ai: bool = True):
    """Download a PDF report"""
    if not REPORTS_ENABLED:
        raise HTTPException(status_code=503, detail="Report generation is not available")
    
    db = load_db()
    
    # Add AI summary if requested
    if include_ai and AI_ENABLED:
        try:
            db['ai_summary'] = generate_report_summary(report_type, db)
        except:
            db['ai_summary'] = {}
    
    try:
        pdf_bytes = generate_pdf_report(db, report_type)
        
        filename = f"EnergyAI_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating PDF: {str(e)}")

@app.get("/api/download/excel")
def download_excel_report(report_type: str = "Executive Summary"):
    """Download an Excel report"""
    if not REPORTS_ENABLED:
        raise HTTPException(status_code=503, detail="Report generation is not available")
    
    db = load_db()
    
    try:
        excel_bytes = generate_excel_report(db, report_type)
        
        filename = f"EnergyAI_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
        
        return Response(
            content=excel_bytes,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating Excel: {str(e)}")

@app.get("/api/download/csv")
def download_csv_report(section: str = "all"):
    """Download a CSV report"""
    if not REPORTS_ENABLED:
        raise HTTPException(status_code=503, detail="Report generation is not available")
    
    db = load_db()
    
    try:
        csv_content = generate_csv_report(db, section)
        
        filename = f"EnergyAI_Report_{section}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
        
        return Response(
            content=csv_content,
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating CSV: {str(e)}")

@app.get("/api/download/status")
def download_status():
    """Check if download features are available"""
    return {
        "enabled": REPORTS_ENABLED,
        "formats": ["pdf", "excel", "csv"] if REPORTS_ENABLED else []
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

