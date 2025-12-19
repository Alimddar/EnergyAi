from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter
import csv
import io
from datetime import datetime
import json

def generate_pdf_report(data: dict, report_type: str = "Executive Summary") -> bytes:
    """Generate a PDF report from energy data"""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=50, leftMargin=50, topMargin=50, bottomMargin=50)
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=30,
        textColor=colors.HexColor('#1a1a2e'),
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        spaceAfter=12,
        spaceBefore=20,
        textColor=colors.HexColor('#00ff88')
    )
    
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=8,
        textColor=colors.HexColor('#333333')
    )
    
    elements = []
    
    # Title
    elements.append(Paragraph(f"EnergyAI {report_type}", title_style))
    elements.append(Paragraph(f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", 
                              ParagraphStyle('Date', parent=styles['Normal'], alignment=TA_CENTER, textColor=colors.gray)))
    elements.append(Spacer(1, 30))
    
    # Dashboard Stats
    stats = data.get('dashboard', {}).get('stats', {})
    if stats:
        elements.append(Paragraph("Key Metrics Overview", heading_style))
        
        stats_data = [
            ['Metric', 'Current Value', 'Status'],
            ['Current Load', f"{stats.get('currentLoad', {}).get('value', 0)} kW", 
             f"of {stats.get('currentLoad', {}).get('capacity', 0)} kW capacity"],
            ["Today's Cost", f"${stats.get('todaysCost', {}).get('value', 0)}", 
             f"{stats.get('todaysCost', {}).get('changePercent', 0)}% vs yesterday"],
            ['Active Alerts', str(stats.get('activeAlerts', {}).get('value', 0)), 
             f"{stats.get('activeAlerts', {}).get('critical', 0)} critical"],
            ['Efficiency', f"{stats.get('efficiency', {}).get('value', 0)}%", 
             f"Target: {stats.get('efficiency', {}).get('target', 0)}%"]
        ]
        
        table = Table(stats_data, colWidths=[2*inch, 1.5*inch, 2*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a1a2e')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8f9fa')),
            ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor('#333333')),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#dee2e6')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')])
        ]))
        elements.append(table)
        elements.append(Spacer(1, 20))
    
    # Alerts Summary
    alerts = data.get('alerts', {})
    if alerts:
        elements.append(Paragraph("Alerts Summary", heading_style))
        
        summary = alerts.get('summary', {})
        alerts_text = f"Critical: {summary.get('critical', 0)} | Warning: {summary.get('warning', 0)} | Info: {summary.get('info', 0)}"
        elements.append(Paragraph(alerts_text, normal_style))
        
        active_alerts = alerts.get('active', [])[:5]
        if active_alerts:
            alert_data = [['Severity', 'Title', 'Location', 'Time']]
            for alert in active_alerts:
                alert_data.append([
                    alert.get('severity', 'N/A').upper(),
                    alert.get('title', 'N/A')[:30],
                    alert.get('location', 'N/A'),
                    alert.get('time', 'N/A')
                ])
            
            alert_table = Table(alert_data, colWidths=[1*inch, 2.5*inch, 1.5*inch, 1*inch])
            alert_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#ff4757')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#dee2e6')),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#fff5f5')])
            ]))
            elements.append(alert_table)
        elements.append(Spacer(1, 20))
    
    # Zones Overview
    zones = data.get('zones', {}).get('list', [])
    if zones:
        elements.append(Paragraph("Zone Performance", heading_style))
        
        zone_data = [['Zone', 'Label', 'Current Load', 'Status']]
        for zone in zones:
            zone_data.append([
                zone.get('name', 'N/A'),
                zone.get('label', 'N/A'),
                f"{zone.get('currentLoad', 0)} kW",
                zone.get('status', 'N/A').upper()
            ])
        
        zone_table = Table(zone_data, colWidths=[1.5*inch, 1.5*inch, 1.5*inch, 1.5*inch])
        zone_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#00d4ff')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#dee2e6')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f0f9ff')])
        ]))
        elements.append(zone_table)
        elements.append(Spacer(1, 20))
    
    # Equipment Health
    equipment = data.get('equipment', {}).get('list', [])
    if equipment:
        elements.append(Paragraph("Equipment Health Status", heading_style))
        
        eq_data = [['Equipment', 'Type', 'Health %', 'Status']]
        for eq in equipment:
            eq_data.append([
                eq.get('name', 'N/A'),
                eq.get('type', 'N/A'),
                f"{eq.get('health', 0)}%",
                eq.get('status', 'N/A').upper()
            ])
        
        eq_table = Table(eq_data, colWidths=[2*inch, 1.5*inch, 1*inch, 1.5*inch])
        eq_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#ff9f43')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#dee2e6')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#fff9f0')])
        ]))
        elements.append(eq_table)
        elements.append(Spacer(1, 20))
    
    # AI Summary if available
    ai_summary = data.get('ai_summary', {})
    if ai_summary and ai_summary.get('executiveSummary'):
        elements.append(Paragraph("AI-Generated Insights", heading_style))
        elements.append(Paragraph(f"<b>Executive Summary:</b> {ai_summary.get('executiveSummary', '')}", normal_style))
        
        findings = ai_summary.get('keyFindings', [])
        if findings:
            elements.append(Paragraph("<b>Key Findings:</b>", normal_style))
            for finding in findings:
                elements.append(Paragraph(f"• {finding}", normal_style))
        
        recommendations = ai_summary.get('recommendations', [])
        if recommendations:
            elements.append(Paragraph("<b>Recommendations:</b>", normal_style))
            for rec in recommendations:
                elements.append(Paragraph(f"• {rec}", normal_style))
        
        if ai_summary.get('outlook'):
            elements.append(Paragraph(f"<b>Outlook:</b> {ai_summary.get('outlook', '')}", normal_style))
    
    # Footer
    elements.append(Spacer(1, 40))
    elements.append(Paragraph("Generated by EnergyAI Dashboard", 
                              ParagraphStyle('Footer', parent=styles['Normal'], alignment=TA_CENTER, 
                                           textColor=colors.gray, fontSize=8)))
    
    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()


def generate_excel_report(data: dict, report_type: str = "Executive Summary") -> bytes:
    """Generate an Excel report from energy data"""
    wb = openpyxl.Workbook()
    
    # Styles
    header_font = Font(bold=True, color='FFFFFF', size=11)
    header_fill = PatternFill(start_color='1a1a2e', end_color='1a1a2e', fill_type='solid')
    border = Border(
        left=Side(style='thin', color='dee2e6'),
        right=Side(style='thin', color='dee2e6'),
        top=Side(style='thin', color='dee2e6'),
        bottom=Side(style='thin', color='dee2e6')
    )
    
    # Summary Sheet
    ws = wb.active
    ws.title = "Summary"
    
    ws['A1'] = f"EnergyAI {report_type}"
    ws['A1'].font = Font(bold=True, size=16)
    ws['A2'] = f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}"
    ws['A2'].font = Font(italic=True, color='666666')
    
    # Key Metrics
    stats = data.get('dashboard', {}).get('stats', {})
    if stats:
        row = 4
        ws.cell(row=row, column=1, value="KEY METRICS").font = Font(bold=True, size=12, color='00ff88')
        row += 1
        
        headers = ['Metric', 'Value', 'Details']
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=row, column=col, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.border = border
        
        row += 1
        metrics = [
            ('Current Load', f"{stats.get('currentLoad', {}).get('value', 0)} kW", 
             f"Capacity: {stats.get('currentLoad', {}).get('capacity', 0)} kW"),
            ("Today's Cost", f"${stats.get('todaysCost', {}).get('value', 0)}", 
             f"{stats.get('todaysCost', {}).get('changePercent', 0)}% vs yesterday"),
            ('Active Alerts', stats.get('activeAlerts', {}).get('value', 0), 
             f"{stats.get('activeAlerts', {}).get('critical', 0)} critical"),
            ('Efficiency', f"{stats.get('efficiency', {}).get('value', 0)}%", 
             f"Target: {stats.get('efficiency', {}).get('target', 0)}%")
        ]
        
        for metric in metrics:
            for col, val in enumerate(metric, 1):
                cell = ws.cell(row=row, column=col, value=val)
                cell.border = border
            row += 1
    
    # Alerts Sheet
    alerts = data.get('alerts', {}).get('active', [])
    if alerts:
        ws_alerts = wb.create_sheet("Alerts")
        ws_alerts['A1'] = "Active Alerts"
        ws_alerts['A1'].font = Font(bold=True, size=14)
        
        headers = ['ID', 'Severity', 'Title', 'Location', 'Time', 'Status']
        for col, header in enumerate(headers, 1):
            cell = ws_alerts.cell(row=3, column=col, value=header)
            cell.font = header_font
            cell.fill = PatternFill(start_color='ff4757', end_color='ff4757', fill_type='solid')
            cell.border = border
        
        for row_num, alert in enumerate(alerts, 4):
            ws_alerts.cell(row=row_num, column=1, value=alert.get('id', '')).border = border
            ws_alerts.cell(row=row_num, column=2, value=alert.get('severity', '').upper()).border = border
            ws_alerts.cell(row=row_num, column=3, value=alert.get('title', '')).border = border
            ws_alerts.cell(row=row_num, column=4, value=alert.get('location', '')).border = border
            ws_alerts.cell(row=row_num, column=5, value=alert.get('time', '')).border = border
            ws_alerts.cell(row=row_num, column=6, value=alert.get('status', '')).border = border
        
        # Adjust column widths
        for col in range(1, 7):
            ws_alerts.column_dimensions[get_column_letter(col)].width = 15
    
    # Zones Sheet
    zones = data.get('zones', {}).get('list', [])
    if zones:
        ws_zones = wb.create_sheet("Zones")
        ws_zones['A1'] = "Zone Performance"
        ws_zones['A1'].font = Font(bold=True, size=14)
        
        headers = ['Zone ID', 'Name', 'Label', 'Current Load (kW)', 'Max Load (kW)', 'Status']
        for col, header in enumerate(headers, 1):
            cell = ws_zones.cell(row=3, column=col, value=header)
            cell.font = header_font
            cell.fill = PatternFill(start_color='00d4ff', end_color='00d4ff', fill_type='solid')
            cell.border = border
        
        for row_num, zone in enumerate(zones, 4):
            ws_zones.cell(row=row_num, column=1, value=zone.get('id', '')).border = border
            ws_zones.cell(row=row_num, column=2, value=zone.get('name', '')).border = border
            ws_zones.cell(row=row_num, column=3, value=zone.get('label', '')).border = border
            ws_zones.cell(row=row_num, column=4, value=zone.get('currentLoad', 0)).border = border
            ws_zones.cell(row=row_num, column=5, value=zone.get('maxLoad', 0)).border = border
            ws_zones.cell(row=row_num, column=6, value=zone.get('status', '')).border = border
        
        for col in range(1, 7):
            ws_zones.column_dimensions[get_column_letter(col)].width = 15
    
    # Equipment Sheet
    equipment = data.get('equipment', {}).get('list', [])
    if equipment:
        ws_eq = wb.create_sheet("Equipment")
        ws_eq['A1'] = "Equipment Health"
        ws_eq['A1'].font = Font(bold=True, size=14)
        
        headers = ['ID', 'Name', 'Type', 'Zone', 'Health %', 'Status', 'Last Maintenance']
        for col, header in enumerate(headers, 1):
            cell = ws_eq.cell(row=3, column=col, value=header)
            cell.font = header_font
            cell.fill = PatternFill(start_color='ff9f43', end_color='ff9f43', fill_type='solid')
            cell.border = border
        
        for row_num, eq in enumerate(equipment, 4):
            ws_eq.cell(row=row_num, column=1, value=eq.get('id', '')).border = border
            ws_eq.cell(row=row_num, column=2, value=eq.get('name', '')).border = border
            ws_eq.cell(row=row_num, column=3, value=eq.get('type', '')).border = border
            ws_eq.cell(row=row_num, column=4, value=eq.get('zone', '')).border = border
            ws_eq.cell(row=row_num, column=5, value=eq.get('health', 0)).border = border
            ws_eq.cell(row=row_num, column=6, value=eq.get('status', '')).border = border
            ws_eq.cell(row=row_num, column=7, value=eq.get('lastMaintenance', '')).border = border
        
        for col in range(1, 8):
            ws_eq.column_dimensions[get_column_letter(col)].width = 15
    
    # Adjust Summary column widths
    ws.column_dimensions['A'].width = 20
    ws.column_dimensions['B'].width = 20
    ws.column_dimensions['C'].width = 30
    
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer.getvalue()


def generate_csv_report(data: dict, report_section: str = "all") -> str:
    """Generate a CSV report from energy data"""
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow([f"EnergyAI Report - {report_section.title()}"])
    writer.writerow([f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}"])
    writer.writerow([])
    
    if report_section in ['all', 'summary']:
        stats = data.get('dashboard', {}).get('stats', {})
        if stats:
            writer.writerow(['=== KEY METRICS ==='])
            writer.writerow(['Metric', 'Value', 'Details'])
            writer.writerow(['Current Load', f"{stats.get('currentLoad', {}).get('value', 0)} kW", 
                           f"Capacity: {stats.get('currentLoad', {}).get('capacity', 0)} kW"])
            writer.writerow(["Today's Cost", f"${stats.get('todaysCost', {}).get('value', 0)}", 
                           f"{stats.get('todaysCost', {}).get('changePercent', 0)}% vs yesterday"])
            writer.writerow(['Active Alerts', stats.get('activeAlerts', {}).get('value', 0), 
                           f"{stats.get('activeAlerts', {}).get('critical', 0)} critical"])
            writer.writerow(['Efficiency', f"{stats.get('efficiency', {}).get('value', 0)}%", 
                           f"Target: {stats.get('efficiency', {}).get('target', 0)}%"])
            writer.writerow([])
    
    if report_section in ['all', 'alerts']:
        alerts = data.get('alerts', {}).get('active', [])
        if alerts:
            writer.writerow(['=== ACTIVE ALERTS ==='])
            writer.writerow(['ID', 'Severity', 'Title', 'Location', 'Time', 'Status'])
            for alert in alerts:
                writer.writerow([
                    alert.get('id', ''),
                    alert.get('severity', '').upper(),
                    alert.get('title', ''),
                    alert.get('location', ''),
                    alert.get('time', ''),
                    alert.get('status', '')
                ])
            writer.writerow([])
    
    if report_section in ['all', 'zones']:
        zones = data.get('zones', {}).get('list', [])
        if zones:
            writer.writerow(['=== ZONES ==='])
            writer.writerow(['ID', 'Name', 'Label', 'Current Load (kW)', 'Max Load (kW)', 'Status'])
            for zone in zones:
                writer.writerow([
                    zone.get('id', ''),
                    zone.get('name', ''),
                    zone.get('label', ''),
                    zone.get('currentLoad', 0),
                    zone.get('maxLoad', 0),
                    zone.get('status', '')
                ])
            writer.writerow([])
    
    if report_section in ['all', 'equipment']:
        equipment = data.get('equipment', {}).get('list', [])
        if equipment:
            writer.writerow(['=== EQUIPMENT ==='])
            writer.writerow(['ID', 'Name', 'Type', 'Zone', 'Health %', 'Status', 'Last Maintenance'])
            for eq in equipment:
                writer.writerow([
                    eq.get('id', ''),
                    eq.get('name', ''),
                    eq.get('type', ''),
                    eq.get('zone', ''),
                    eq.get('health', 0),
                    eq.get('status', ''),
                    eq.get('lastMaintenance', '')
                ])
    
    return output.getvalue()

