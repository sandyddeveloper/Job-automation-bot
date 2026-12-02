import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email.encoders import encode_base64
from datetime import datetime
import pandas as pd
from loguru import logger

try:
    from backend.engine.config import EMAIL, EMAIL_PASSWORD, SMTP_SERVER, SMTP_PORT, RECEIVER_EMAIL, ROLE_DISPLAY_NAME, CORE_STACK
except ImportError:
    from config import EMAIL, EMAIL_PASSWORD, SMTP_SERVER, SMTP_PORT, RECEIVER_EMAIL, ROLE_DISPLAY_NAME, CORE_STACK

def generate_excel_report(jobs, filepath):
    """
    Generate an Excel sheet of the jobs with auto-filters and premium formatting.
    """
    cols_to_keep = ["Match", "Company", "Company Type", "Role", "Location", "Experience", "Salary", "Key Skills", "HR Email", "Apply Link", "Source", "Date Posted"]
    default_stack_str = ", ".join([s.title() for s in CORE_STACK[:3]])

    # Defensive deduplication
    seen = set()
    unique_jobs = []
    for j in sorted(jobs or [], key=lambda x: int(x.get("match_score", 75)), reverse=True):
        raw_link = j.get("apply_link") or j.get("apply") or ""
        key = (raw_link, (j.get("company") or "").lower().strip(), (j.get("role") or "").lower().strip())
        if key not in seen:
            seen.add(key)
            unique_jobs.append(j)
    jobs = unique_jobs

    if not jobs:
        # Create an empty dataframe with columns
        df = pd.DataFrame(columns=cols_to_keep)
    else:
        # Prepare list of dicts with standardized keys
        formatted_rows = []
        for j in jobs:
            skills_val = j.get("skills_found") or j.get("skills") or []
            skills_str = ", ".join(skills_val) if isinstance(skills_val, list) else str(skills_val)
            score_num = int(j.get("match_score", 75))
            formatted_rows.append({
                "Match": f"{score_num}%",
                "Company": j.get("company", "N/A"),
                "Company Type": j.get("company_type", "Startup"),
                "Role": j.get("role", "N/A"),
                "Location": j.get("location", "Chennai"),
                "Experience": j.get("experience", "2 Years"),
                "Salary": j.get("salary", "Not Disclosed"),
                "Key Skills": skills_str or default_stack_str,
                "HR Email": (j.get("hr_email") if (j.get("hr_email") and "@" in str(j.get("hr_email")) and not any(bad in str(j.get("hr_email")).lower() for bad in ["example.", "internshala.", "domain.", "test."])) else "Portal Application"),
                "Apply Link": j.get("apply") or j.get("apply_link") or "#",
                "Source": j.get("source", "Platform"),
                "Date Posted": j.get("posted_date", datetime.now().strftime("%Y-%m-%d"))
            })
            
        df = pd.DataFrame(formatted_rows)
        # Ensure all columns exist in expected order
        for col in cols_to_keep:
            if col not in df.columns:
                df[col] = ""
        df = df[cols_to_keep]

    # Save to Excel
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    
    # Save using ExcelWriter for custom formatting
    with pd.ExcelWriter(filepath, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name="Jobs Report")
        
        # Style sheet using openpyxl
        workbook = writer.book
        worksheet = writer.sheets["Jobs Report"]
        
        # 1. Enable Auto Filter dropdowns on all columns
        worksheet.auto_filter.ref = worksheet.dimensions
        
        # 2. Format Header Row (Dark Blue background, white bold text)
        from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
        
        header_font = Font(name="Segoe UI", size=11, bold=True, color="FFFFFF")
        header_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid") # Dark Blue
        center_alignment = Alignment(horizontal="center", vertical="center")
        left_alignment = Alignment(horizontal="left", vertical="center")
        
        thin_side = Side(border_style="thin", color="CBD5E1")
        thin_border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)
        
        # Style header cells
        for col_idx in range(1, len(cols_to_keep) + 1):
            cell = worksheet.cell(row=1, column=col_idx)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = center_alignment
            cell.border = thin_border
            
        # 3. Format Data Cells
        data_font = Font(name="Segoe UI", size=10)
        for row in range(2, worksheet.max_row + 1):
            for col in range(1, worksheet.max_column + 1):
                cell = worksheet.cell(row=row, column=col)
                cell.font = data_font
                cell.border = thin_border
                if col in [1, 5, 6, 7, 9, 11, 12]: # Match, Location, Experience, Salary, Email, Source, Date
                    cell.alignment = center_alignment
                else:
                    cell.alignment = left_alignment
                    
        # 4. Auto-fit columns dynamically with padding
        for col in worksheet.columns:
            max_len = 0
            col_letter = col[0].column_letter
            for cell in col:
                val = str(cell.value or '')
                if len(val) > max_len:
                    max_len = len(val)
            worksheet.column_dimensions[col_letter].width = max(max_len + 3, 12)
            
    logger.info(f"Premium Excel report with autofilters saved locally at {filepath}")

def build_html_body(jobs, total_scraped, saved_count, duplicate_count):
    """
    Build a styled HTML email body.
    """
    date_str = datetime.now().strftime("%B %d, %Y")
    
    # Defensive deduplication
    seen = set()
    unique_jobs = []
    for j in jobs or []:
        raw_link = j.get("apply_link") or j.get("apply") or ""
        key = (raw_link, (j.get("company") or "").lower().strip(), (j.get("role") or "").lower().strip())
        if key not in seen:
            seen.add(key)
            unique_jobs.append(j)
    jobs = unique_jobs

    # Count company tiers and high matches
    mnc_total = sum(1 for j in (jobs or []) if j.get("company_type") == "MNC")
    product_total = sum(1 for j in (jobs or []) if j.get("company_type") == "Product")
    startup_total = sum(1 for j in (jobs or []) if j.get("company_type") == "Startup")
    high_match_total = sum(1 for j in (jobs or []) if int(j.get("match_score", 75)) >= 85)

    # Table rows
    table_rows = ""
    if not jobs:
        table_rows = f"""
        <tr>
            <td colspan="7" style="text-align: center; padding: 25px; color: #64748b; font-size: 14px;">
                No new jobs matched your strict filters ({ROLE_DISPLAY_NAME} + Chennai + 2 Years Experience) today.
            </td>
        </tr>
        """
    else:
        today_str = datetime.now().strftime("%Y-%m-%d")
        for idx, job in enumerate(jobs):
            bg_color = "#ffffff" if idx % 2 == 0 else "#f8fafc"
            apply_link = job.get("apply") or job.get("apply_link") or "#"
            raw_hr = job.get("hr_email")
            if raw_hr and "@" in str(raw_hr) and not any(bad in str(raw_hr).lower() for bad in ["example.", "internshala.", "domain.", "test."]):
                hr_clean = str(raw_hr).strip()
                hr_html = f'<a href="mailto:{hr_clean}" style="color: #0f766e; text-decoration: none; font-weight: 700; font-family: monospace; font-size: 11px;">{hr_clean}</a>'
            else:
                hr_html = '<span style="display: inline-block; background-color: #f1f5f9; color: #64748b; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 4px; border: 1px solid #e2e8f0;">Portal Link</span>'

            is_today = job.get("is_today") or (job.get("posted_date") == today_str)
            comp_type = job.get("company_type") or "Startup"
            score_num = int(job.get("match_score", 75))
            salary_str = job.get("salary") or "Not Disclosed"
            
            # Match badge styling
            if score_num >= 85:
                match_badge = f'<span style="background-color: #dcfce7; color: #15803d; border: 1px solid #86efac; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 9999px;">{score_num}%</span>'
            elif score_num >= 70:
                match_badge = f'<span style="background-color: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 9999px;">{score_num}%</span>'
            else:
                match_badge = f'<span style="background-color: #fef3c7; color: #b45309; border: 1px solid #fde68a; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 9999px;">{score_num}%</span>'
            
            badge_today = '<span style="background-color: #dcfce7; color: #15803d; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; margin-left: 6px;">TODAY</span>' if is_today else ''
            
            if comp_type == "MNC":
                badge_type = '<span style="background-color: #dbeafe; color: #1e40af; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; margin-left: 4px;">MNC</span>'
            elif comp_type == "Product":
                badge_type = '<span style="background-color: #fef3c7; color: #92400e; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; margin-left: 4px;">PRODUCT</span>'
            else:
                badge_type = '<span style="background-color: #f3e8ff; color: #7e22ce; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; margin-left: 4px;">STARTUP</span>'
            
            # Skills chips
            skills_val = job.get("skills_found") or job.get("skills") or []
            if isinstance(skills_val, str):
                skills_list = [s.strip() for s in skills_val.split(",") if s.strip()]
            else:
                skills_list = list(skills_val)
            
            skills_chips = ""
            if skills_list:
                for sk in skills_list[:4]: # show up to 4 key stack items
                    skills_chips += f'<span style="display: inline-block; background-color: #f1f5f9; color: #475569; font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 3px; margin-right: 4px; margin-top: 4px; border: 1px solid #e2e8f0;">{sk}</span>'
            
            salary_html = ""
            if salary_str and salary_str != "Not Disclosed":
                salary_html = f'<div style="font-size: 11px; color: #15803d; font-weight: 600; margin-top: 2px;">{salary_str}</div>'

            table_rows += f"""
            <tr style="background-color: {bg_color}; border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 12px; text-align: center; vertical-align: middle;">{match_badge}</td>
                <td style="padding: 12px; font-weight: bold; color: #1e293b; vertical-align: middle;">
                    <div>{job.get('company', 'N/A')}</div>
                    <div>{badge_type}</div>
                </td>
                <td style="padding: 12px; color: #334155; vertical-align: middle;">
                    <div style="font-weight: 600;">{job.get('role', 'N/A')}{badge_today}</div>
                    <div style="margin-top: 2px;">{skills_chips}</div>
                </td>
                <td style="padding: 12px; color: #475569; vertical-align: middle; font-size: 13px;">{job.get('location', 'N/A')}</td>
                <td style="padding: 12px; color: #475569; vertical-align: middle; font-size: 13px;">
                    <div>{job.get('experience', '2 Years') or '2 Years'}</div>
                    {salary_html}
                </td>
                <td style="padding: 12px; vertical-align: middle;">{hr_html}</td>
                <td style="padding: 12px; text-align: center; vertical-align: middle;">
                    <a href="{apply_link}" target="_blank" style="display: inline-block; padding: 6px 14px; font-size: 12px; color: #ffffff; background-color: #2563eb; text-decoration: none; border-radius: 4px; font-weight: 600;">Apply</a>
                </td>
            </tr>
            """

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Daily Job Alert Report</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9; margin: 0; padding: 20px; color: #1e293b;">
        <div style="max-width: 860px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0;">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px 20px; text-align: center; color: #ffffff;">
                <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px;">Job Automation Bot</h1>
                <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Daily Job Alert Report &bull; {date_str}</p>
            </div>
            
            <!-- Summary Stats -->
            <div style="padding: 20px; border-bottom: 1px solid #e2e8f0; background-color: #fafaf9;">
                <h3 style="margin: 0 0 15px 0; color: #334155; font-size: 16px;">Run Execution Metrics (All Industry Tiers)</h3>
                <div style="display: flex; gap: 8px; justify-content: space-between;">
                    <div style="flex: 1; background-color: #ffffff; padding: 12px; border-radius: 6px; text-align: center; border: 1px solid #e2e8f0;">
                        <span style="display: block; font-size: 18px; font-weight: 700; color: #1e3a8a;">{total_scraped}</span>
                        <span style="font-size: 10px; color: #64748b; text-transform: uppercase;">Total Scraped</span>
                    </div>
                    <div style="flex: 1; background-color: #ffffff; padding: 12px; border-radius: 6px; text-align: center; border: 1px solid #e2e8f0;">
                        <span style="display: block; font-size: 18px; font-weight: 700; color: #16a34a;">{saved_count}</span>
                        <span style="font-size: 10px; color: #64748b; text-transform: uppercase;">Filtered & Saved</span>
                    </div>
                    <div style="flex: 1; background-color: #ffffff; padding: 12px; border-radius: 6px; text-align: center; border: 1px solid #bbf7d0;">
                        <span style="display: block; font-size: 18px; font-weight: 700; color: #15803d;">{high_match_total}</span>
                        <span style="font-size: 10px; color: #15803d; text-transform: uppercase; font-weight: 600;">High Match (&ge;85%)</span>
                    </div>
                    <div style="flex: 1; background-color: #ffffff; padding: 12px; border-radius: 6px; text-align: center; border: 1px solid #dbeafe;">
                        <span style="display: block; font-size: 18px; font-weight: 700; color: #1e40af;">{mnc_total}</span>
                        <span style="font-size: 10px; color: #1e40af; text-transform: uppercase; font-weight: 600;">MNCs</span>
                    </div>
                    <div style="flex: 1; background-color: #ffffff; padding: 12px; border-radius: 6px; text-align: center; border: 1px solid #fef3c7;">
                        <span style="display: block; font-size: 18px; font-weight: 700; color: #92400e;">{product_total + startup_total}</span>
                        <span style="font-size: 10px; color: #92400e; text-transform: uppercase; font-weight: 600;">Product / Startups</span>
                    </div>
                    <div style="flex: 1; background-color: #ffffff; padding: 12px; border-radius: 6px; text-align: center; border: 1px solid #e2e8f0;">
                        <span style="display: block; font-size: 18px; font-weight: 700; color: #d97706;">{duplicate_count}</span>
                        <span style="font-size: 10px; color: #64748b; text-transform: uppercase;">Duplicates Excluded</span>
                    </div>
                </div>
            </div>
            
            <!-- Job Listings Table -->
            <div style="padding: 20px;">
                <h3 style="margin: 0 0 15px 0; color: #334155; font-size: 16px;">Matching Job Opportunities</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
                        <thead>
                            <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
                                <th style="padding: 12px; text-align: center; color: #475569; font-weight: 600;">Match</th>
                                <th style="padding: 12px; color: #475569; font-weight: 600;">Company</th>
                                <th style="padding: 12px; color: #475569; font-weight: 600;">Role & Stack</th>
                                <th style="padding: 12px; color: #475569; font-weight: 600;">Location</th>
                                <th style="padding: 12px; color: #475569; font-weight: 600;">Exp & Salary</th>
                                <th style="padding: 12px; color: #475569; font-weight: 600;">HR Contact</th>
                                <th style="padding: 12px; text-align: center; color: #475569; font-weight: 600;">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {table_rows}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Footer Info -->
            <div style="background-color: #f8fafc; padding: 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b;">
                <p style="margin: 0 0 8px 0;">This email was automatically generated by the Job Automation Bot.</p>
                <p style="margin: 0;">An Excel spreadsheet containing all active details is attached to this email.</p>
            </div>
        </div>
    </body>
    </html>
    """
    return html

def send_email_report(jobs, total_scraped_count, saved_count, duplicate_count, recipient_email=None, role_name=None):
    """
    Compile Excel sheet, build HTML alert, and email to recipient_email or RECEIVER_EMAIL.
    """
    date_tag = datetime.now().strftime("%Y-%m-%d")
    target_receiver = (recipient_email or RECEIVER_EMAIL or "").strip()
    active_role_title = role_name or ROLE_DISPLAY_NAME
    logger.info(f"Preparing email report to {target_receiver} for role '{active_role_title}'...")
    
    # Paths for temporary attachment files
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    excel_dir = os.path.join(root_dir, "backend", "data", "reports")
    os.makedirs(excel_dir, exist_ok=True)
    excel_filename = f"jobs_report_{date_tag}.xlsx"
    excel_path = os.path.join(excel_dir, excel_filename)
    
    # Generate the excel spreadsheet
    generate_excel_report(jobs, excel_path)
    
    # Setup MIME Message
    msg = MIMEMultipart()
    msg['From'] = EMAIL or "Job Bot <jobbot@example.com>"
    msg['To'] = target_receiver
    msg['Subject'] = f"Daily Job Alert Report - {saved_count} Jobs Found ({active_role_title}) ({date_tag})"
    
    # Attach HTML body
    html_content = build_html_body(jobs, total_scraped_count, saved_count, duplicate_count)
    msg.attach(MIMEText(html_content, 'html'))
    
    # Attach Excel sheet
    try:
        if os.path.exists(excel_path):
            with open(excel_path, 'rb') as f:
                part = MIMEBase('application', 'octet-stream')
                part.set_payload(f.read())
                encode_base64(part)
                part.add_header(
                    'Content-Disposition',
                    f'attachment; filename="{excel_filename}"'
                )
                msg.attach(part)
    except Exception as exc:
        logger.error(f"Failed to attach Excel file to email: {exc}")
        
    # Check SMTP credentials
    if not EMAIL or not EMAIL_PASSWORD or "@" not in EMAIL or "your-" in EMAIL:
        logger.warning("SMTP Email credentials not configured in .env! Skipping actual email send.")
        logger.info(f"== TEST EMAIL CONTENT (to: {target_receiver}) ==\n"
                    f"Subject: {msg['Subject']}\n"
                    f"Total Saved: {saved_count} | Duplicates: {duplicate_count}\n"
                    f"Report generated successfully and saved at: {excel_path}\n"
                    "================================================")
        return False
        
    # Attempt to send email directly using EMAIL and EMAIL_PASSWORD
    clean_email = EMAIL.strip()
    clean_password = EMAIL_PASSWORD.replace(" ", "").strip()
    recipients = [e.strip() for e in target_receiver.split(",") if e.strip()]
    if not recipients:
        logger.error("No valid recipient email provided.")
        return False
    
    try:
        logger.info(f"Sending email report to {recipients} via Gmail...")
        server = None
        # Try SSL port 465 first
        try:
            server = smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20)
            server.login(clean_email, clean_password)
        except Exception as ssl_err:
            logger.warning(f"SSL 465 connection failed ({ssl_err}), attempting TLS 587...")
            server = smtplib.SMTP("smtp.gmail.com", 587, timeout=20)
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(clean_email, clean_password)

        for recipient in recipients:
            try:
                server.sendmail(clean_email, recipient, msg.as_string())
                logger.info(f"Email successfully delivered to: {recipient}")
            except Exception as rcpt_err:
                logger.error(f"Failed sending email to {recipient}: {rcpt_err}")

        server.quit()
        logger.info("Email report process completed successfully.")
        return True
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
        return False

def send_applications_summary(applied_jobs, skipped_jobs):
    """
    Send an email summary of the applied and skipped/pending jobs to RECEIVER_EMAIL.
    """
    if not applied_jobs and not skipped_jobs:
        logger.info("No applications processed, skipping email report.")
        return False

    date_tag = datetime.now().strftime("%Y-%m-%d")
    subject = f"Job Applications Summary Report - {len(applied_jobs)} Applied ({date_tag})"

    # Construct HTML body
    applied_rows = ""
    for idx, job in enumerate(applied_jobs, start=1):
        bg = "#ffffff" if idx % 2 == 0 else "#f8fafc"
        link = job.get("apply_link") or job.get("apply") or "#"
        type_str = "Direct Email" if job.get("hr_email") else "Company Portal"
        applied_rows += f"""
        <tr style="background-color: {bg}; border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 12px; font-weight: bold; color: #1e293b;">{job.get('company', 'N/A')}</td>
            <td style="padding: 12px; color: #334155;">{job.get('role', 'N/A')}</td>
            <td style="padding: 12px; color: #475569;">{job.get('location', 'N/A')}</td>
            <td style="padding: 12px; color: #0f766e;">{type_str}</td>
            <td style="padding: 12px; text-align: center;">
                <a href="{link}" target="_blank" style="color: #2563eb; text-decoration: underline;">Link</a>
            </td>
        </tr>
        """

    skipped_rows = ""
    for idx, job in enumerate(skipped_jobs, start=1):
        bg = "#ffffff" if idx % 2 == 0 else "#f8fafc"
        link = job.get("apply_link") or job.get("apply") or "#"
        skipped_rows += f"""
        <tr style="background-color: {bg}; border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 12px; font-weight: bold; color: #1e293b;">{job.get('company', 'N/A')}</td>
            <td style="padding: 12px; color: #334155;">{job.get('role', 'N/A')}</td>
            <td style="padding: 12px; color: #475569;">{job.get('location', 'N/A')}</td>
            <td style="padding: 12px; text-align: center;">
                <a href="{link}" target="_blank" style="color: #2563eb; text-decoration: underline;">Link</a>
            </td>
        </tr>
        """

    applied_section = ""
    if applied_jobs:
        applied_section = f"""
        <h3 style="color: #16a34a; font-size: 16px; margin-top: 25px;">Successfully Applied Jobs ({len(applied_jobs)})</h3>
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
                <thead>
                    <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Company</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Role</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Location</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Application Method</th>
                        <th style="padding: 12px; text-align: center; color: #475569; font-weight: 600;">Job Link</th>
                    </tr>
                </thead>
                <tbody>
                    {applied_rows}
                </tbody>
            </table>
        </div>
        """

    skipped_section = ""
    if skipped_jobs:
        skipped_section = f"""
        <h3 style="color: #d97706; font-size: 16px; margin-top: 25px;">Skipped / Pending Jobs ({len(skipped_jobs)})</h3>
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
                <thead>
                    <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Company</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Role</th>
                        <th style="padding: 12px; color: #475569; font-weight: 600;">Location</th>
                        <th style="padding: 12px; text-align: center; color: #475569; font-weight: 600;">Job Link</th>
                    </tr>
                </thead>
                <tbody>
                    {skipped_rows}
                </tbody>
            </table>
        </div>
        """

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Job Applications Report</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9; margin: 0; padding: 20px; color: #1e293b;">
        <div style="max-width: 800px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%); padding: 30px 20px; text-align: center; color: #ffffff;">
                <h1 style="margin: 0; font-size: 24px; font-weight: 700;">Job Application Bot</h1>
                <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Applications Summary &bull; {date_tag}</p>
            </div>
            <!-- Summary Stats -->
            <div style="padding: 20px; border-bottom: 1px solid #e2e8f0; background-color: #fafaf9; display: flex; justify-content: space-around;">
                <div style="flex: 1; background-color: #ffffff; padding: 15px; border-radius: 6px; text-align: center; border: 1px solid #e2e8f0; margin: 0 10px;">
                    <span style="display: block; font-size: 24px; font-weight: 700; color: #16a34a;">{len(applied_jobs)}</span>
                    <span style="font-size: 12px; color: #64748b; text-transform: uppercase;">Applied</span>
                </div>
                <div style="flex: 1; background-color: #ffffff; padding: 15px; border-radius: 6px; text-align: center; border: 1px solid #e2e8f0; margin: 0 10px;">
                    <span style="display: block; font-size: 24px; font-weight: 700; color: #d97706;">{len(skipped_jobs)}</span>
                    <span style="font-size: 12px; color: #64748b; text-transform: uppercase;">Skipped/Pending</span>
                </div>
            </div>
            <!-- Lists -->
            <div style="padding: 20px;">
                {applied_section}
                {skipped_section}
            </div>
            <!-- Footer -->
            <div style="background-color: #f8fafc; padding: 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b;">
                <p style="margin: 0;">This email report was automatically generated by the Job Automation Bot.</p>
            </div>
        </div>
    </body>
    </html>
    """

    msg = MIMEMultipart()
    msg['From'] = EMAIL or "Job Bot <jobbot@example.com>"
    msg['To'] = RECEIVER_EMAIL
    msg['Subject'] = subject
    msg.attach(MIMEText(html_content, 'html'))

    # Check credentials
    if not EMAIL or not EMAIL_PASSWORD or "@" not in EMAIL or "your-" in EMAIL:
        logger.warning("SMTP Email credentials not configured in .env! Skipping actual summary email send.")
        return False

    clean_email = EMAIL.strip()
    clean_password = EMAIL_PASSWORD.replace(" ", "").strip()

    try:
        logger.info(f"Sending application summary email to {RECEIVER_EMAIL}...")
        try:
            server = smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=15)
            server.login(clean_email, clean_password)
            server.sendmail(clean_email, RECEIVER_EMAIL, msg.as_string())
            server.quit()
        except Exception:
            server = smtplib.SMTP("smtp.gmail.com", 587, timeout=15)
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(clean_email, clean_password)
            server.sendmail(clean_email, RECEIVER_EMAIL, msg.as_string())
            server.quit()

        logger.info("Application summary email sent successfully.")
        return True
    except Exception as e:
        logger.error(f"Failed to send application summary email: {e}")
        return False
