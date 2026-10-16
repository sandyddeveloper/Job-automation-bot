import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email.encoders import encode_base64
from loguru import logger

try:
    from backend.engine import config
    from backend.app.db.crud import mark_job_as_applied
except ImportError:
    import config
    from database.db import mark_job_as_applied

def load_cover_letter():
    """Load and return the cover letter template text from storage/templates or root."""
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    storage_path = os.path.join(root_dir, "storage", "templates", "cover_letter.txt")
    root_path = os.path.join(root_dir, "cover_letter.txt")
    
    filepath = storage_path if os.path.exists(storage_path) else root_path
    if not os.path.exists(filepath):
        # Return a fallback default if template file is deleted
        return (
            "Dear Hiring Team at {company},\n\n"
            "I am writing to express my interest in the {role} position. "
            "Please find attached my resume.\n\n"
            "Best regards,\n{candidate_name}"
        )
    with open(filepath, "r", encoding="utf-8") as f:
        return f.read()

def send_application_email(job, dry_run=False):
    """
    Format cover letter, attach resume, and send email to the company HR.
    """
    company = job.get("company") or "Hiring Team"
    role = job.get("role") or "Software Engineer"
    hr_email = job.get("hr_email")
    job_id = job.get("id")

    if not hr_email:
        logger.warning(f"Skipping job ID {job_id} ({company}): No HR email found.")
        return False

    # 1. Verify Resume Path
    resume_path = os.path.join(os.getcwd(), config.RESUME_PATH)
    if not os.path.exists(resume_path):
        logger.error(f"Resume file not found at: {resume_path}. Please place your resume there.")
        return False

    # 2. Build Subject and Body
    subject = config.EMAIL_SUBJECT_TEMPLATE.format(
        role=role,
        company=company,
        candidate_name=config.CANDIDATE_NAME
    )
    
    cover_letter_tpl = load_cover_letter()
    body = cover_letter_tpl.format(
        company=company,
        role=role,
        candidate_name=config.CANDIDATE_NAME
    )

    # 3. Setup MIMEMultipart
    msg = MIMEMultipart()
    msg['From'] = config.EMAIL or "Job Applicant <applicant@example.com>"
    msg['To'] = hr_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    # 4. Attach Resume
    try:
        filename = os.path.basename(resume_path)
        with open(resume_path, 'rb') as f:
            part = MIMEBase('application', 'octet-stream')
            part.set_payload(f.read())
            encode_base64(part)
            part.add_header(
                'Content-Disposition',
                f'attachment; filename="{filename}"'
            )
            msg.attach(part)
    except Exception as exc:
        logger.error(f"Failed to attach resume {resume_path} to email: {exc}")
        return False

    # 5. Handle Dry Run
    if dry_run:
        logger.info(f"=== DRY RUN APPLICATION FOR JOB {job_id} ===")
        logger.info(f"To      : {hr_email}")
        logger.info(f"Subject : {subject}")
        logger.info(f"Resume  : {filename} (Verified present)")
        logger.info("--- Body ---")
        logger.info(f"\n{body}")
        logger.info("==========================================")
        # Mark as applied in DB during dry-run? No, keep it unapplied for real sending.
        return True

    # 6. Check Credentials
    if not config.EMAIL or not config.EMAIL_PASSWORD or "@" not in config.EMAIL or "your-" in config.EMAIL:
        logger.error("SMTP Email credentials not fully configured in .env! Cannot send application.")
        return False

    # 7. Send the email directly using EMAIL and EMAIL_PASSWORD
    clean_email = config.EMAIL.strip()
    clean_password = config.EMAIL_PASSWORD.replace(" ", "").strip()

    try:
        logger.info(f"Sending email application to {company} ({hr_email})...")
        try:
            server = smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=15)
            server.login(clean_email, clean_password)
            server.sendmail(clean_email, hr_email, msg.as_string())
            server.quit()
        except Exception:
            server = smtplib.SMTP("smtp.gmail.com", 587, timeout=15)
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(clean_email, clean_password)
            server.sendmail(clean_email, hr_email, msg.as_string())
            server.quit()

        logger.info(f"Successfully applied to {company}!")
        mark_job_as_applied(job_id)
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {hr_email}: {e}")
        return False
