import google.generativeai as genai
import json
from datetime import datetime

# Configure API key
genai.configure(api_key="AIzaSyDwWWcIpnei91cptn7hyD2JXkeZZ0Om2Sc")

# Initialize the model
model = genai.GenerativeModel('gemini-2.5-flash')

def generate_content(prompt: str) -> str:
    """Generate content using Gemini"""
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Gemini API error: {e}")
        raise e

def generate_energy_insight(data: dict) -> str:
    """Generate AI insight based on current energy data"""
    prompt = f"""You are an AI energy analyst for an industrial facility. Based on the following energy consumption data, provide a brief, actionable insight (2-3 sentences max).

Current Data:
- Current Load: {data.get('currentLoad', {}).get('value', 0)} kW (Capacity: {data.get('currentLoad', {}).get('capacity', 0)} kW)
- Today's Cost: ${data.get('todaysCost', {}).get('value', 0)} ({data.get('todaysCost', {}).get('changePercent', 0)}% vs yesterday)
- Active Alerts: {data.get('activeAlerts', {}).get('value', 0)} ({data.get('activeAlerts', {}).get('critical', 0)} critical)
- Efficiency: {data.get('efficiency', {}).get('value', 0)}% (Target: {data.get('efficiency', {}).get('target', 0)}%)

Provide a concise, professional insight about energy usage patterns, potential issues, or optimization opportunities. Start directly with the insight, no greetings."""

    try:
        return generate_content(prompt)
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "quota" in error_msg.lower():
            return "AI is temporarily rate-limited. Please try again in a moment."
        return "Unable to generate insight at this time. Please check your API connection."


def generate_alert_analysis(alerts: list) -> str:
    """Analyze active alerts and provide recommendations"""
    if not alerts:
        return "No active alerts to analyze. All systems are operating normally."
    
    alerts_summary = "\n".join([
        f"- {a.get('severity', 'unknown').upper()}: {a.get('title', 'Unknown')} at {a.get('location', 'Unknown')}"
        for a in alerts[:5]
    ])
    
    prompt = f"""You are an AI energy systems analyst. Analyze these active alerts and provide a brief action plan (3-4 sentences).

Active Alerts:
{alerts_summary}

Provide prioritized recommendations for addressing these alerts. Be specific and actionable. Start directly with the analysis."""

    try:
        return generate_content(prompt)
    except Exception as e:
        return "Unable to analyze alerts at this time."


def generate_zone_analysis(zones: list) -> str:
    """Analyze zone consumption patterns"""
    zones_data = "\n".join([
        f"- {z.get('name', 'Unknown')} ({z.get('label', '')}): {z.get('currentLoad', 0)} kW, Status: {z.get('status', 'unknown')}"
        for z in zones
    ])
    
    prompt = f"""You are an AI energy efficiency expert. Analyze these facility zones and identify optimization opportunities (2-3 sentences).

Zone Data:
{zones_data}

Focus on which zones need attention and potential energy savings. Be concise and specific."""

    try:
        return generate_content(prompt)
    except Exception as e:
        return "Unable to analyze zones at this time."


def generate_equipment_health_report(equipment: list) -> str:
    """Generate equipment health analysis"""
    eq_data = "\n".join([
        f"- {e.get('name', 'Unknown')}: Health {e.get('health', 0)}%, Status: {e.get('status', 'unknown')}"
        for e in equipment
    ])
    
    prompt = f"""You are an AI maintenance analyst. Based on this equipment health data, provide maintenance recommendations (3-4 sentences).

Equipment Status:
{eq_data}

Identify equipment at risk and suggest preventive actions. Prioritize by urgency."""

    try:
        return generate_content(prompt)
    except Exception as e:
        return "Unable to generate equipment report at this time."


def generate_report_summary(report_type: str, data: dict) -> dict:
    """Generate a comprehensive report summary"""
    
    prompt = f"""You are an AI energy analyst generating a {report_type} report summary.

Data Overview:
- Total Consumption: {data.get('analytics', {}).get('currentPeriod', {}).get('totalConsumption', 0)} kWh
- Total Cost: ${data.get('analytics', {}).get('currentPeriod', {}).get('totalCost', 0)}
- Peak Demand: {data.get('analytics', {}).get('currentPeriod', {}).get('peakDemand', 0)} kW
- Efficiency: {data.get('analytics', {}).get('currentPeriod', {}).get('avgEfficiency', 0)}%
- Active Alerts: {data.get('alerts', {}).get('summary', {}).get('critical', 0)} critical, {data.get('alerts', {}).get('summary', {}).get('warning', 0)} warnings

Generate a structured report with:
1. Executive Summary (2-3 sentences)
2. Key Findings (3 bullet points)
3. Recommendations (3 bullet points)
4. Outlook (1-2 sentences)

Format as JSON with keys: executiveSummary, keyFindings (array), recommendations (array), outlook. Return ONLY valid JSON, no markdown."""

    try:
        text = generate_content(prompt)
        
        # Try to parse JSON from response
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0]
        elif "```" in text:
            text = text.split("```")[1].split("```")[0]
        
        return json.loads(text.strip())
    except json.JSONDecodeError:
        return {
            "executiveSummary": "Report generated successfully. Review the detailed metrics below.",
            "keyFindings": [
                f"Total energy consumption: {data.get('analytics', {}).get('currentPeriod', {}).get('totalConsumption', 0)} kWh",
                f"Operating at {data.get('analytics', {}).get('currentPeriod', {}).get('avgEfficiency', 0)}% efficiency",
                f"{data.get('alerts', {}).get('summary', {}).get('critical', 0)} critical alerts require attention"
            ],
            "recommendations": [
                "Review and address critical alerts immediately",
                "Investigate peak demand periods for optimization",
                "Schedule preventive maintenance for at-risk equipment"
            ],
            "outlook": "Continue monitoring key metrics and implementing efficiency improvements."
        }
    except Exception as e:
        return {
            "executiveSummary": "Unable to generate AI summary.",
            "keyFindings": [],
            "recommendations": [],
            "outlook": ""
        }


def generate_prediction_analysis(predictions: dict) -> str:
    """Analyze predictions and provide strategic recommendations"""
    
    forecasts = predictions.get('forecasts', [])
    risks = predictions.get('equipmentRisk', [])
    
    forecast_text = "\n".join([f"- {f.get('title', '')}: {f.get('prediction', '')}" for f in forecasts])
    risk_text = "\n".join([f"- {r.get('equipment', '')}: {r.get('risk', 0)}% risk, {r.get('timeframe', '')}" for r in risks])
    
    prompt = f"""You are an AI strategic energy advisor. Based on these predictions, provide actionable strategic advice (3-4 sentences).

Forecasts:
{forecast_text}

Equipment Risk:
{risk_text}

Provide strategic recommendations to optimize operations and prevent issues. Be specific about timing and priorities."""

    try:
        return generate_content(prompt)
    except Exception as e:
        return "Unable to generate prediction analysis at this time."


def chat_with_energy_data(question: str, context: dict) -> str:
    """Answer questions about energy data using AI"""
    
    prompt = f"""You are an AI assistant for an industrial energy monitoring system. Answer the following question based on the facility data.

Facility Data:
- Current Load: {context.get('stats', {}).get('currentLoad', {}).get('value', 0)} kW
- Today's Cost: ${context.get('stats', {}).get('todaysCost', {}).get('value', 0)}
- Efficiency: {context.get('stats', {}).get('efficiency', {}).get('value', 0)}%
- Active Alerts: {context.get('alertCount', 0)}
- Zones: {len(context.get('zones', []))}
- Equipment: {len(context.get('equipment', []))} assets

User Question: {question}

Provide a helpful, accurate response. If you don't have enough data to answer, say so. Be concise."""

    try:
        return generate_content(prompt)
    except Exception as e:
        return "I'm unable to process your question at this time. Please try again later."
