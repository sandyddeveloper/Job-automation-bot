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
    backend_path = os.path.join(root_dir, "backend", "data", "cover_letter.txt")
    root_path = os.path.join(root_dir, "cover_letter.txt")
    
    filepath = backend_path if os.path.exists(backend_path) else root_path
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

def send_application_email(
    job, 
    dry_run=False, 
    recipient_override=None, 
    custom_cover_letter=None, 
    candidate_name=None
):
    """
    Format cover letter, attach resume, and send email to the company HR or applicant test address.
    """
    company = job.get("company") or "Hiring Team"
    role = job.get("role") or "Software Engineer"
    job_id = job.get("id")
    hr_email = recipient_override or job.get("hr_email")
    applicant_name = candidate_name or config.CANDIDATE_NAME or "Job Applicant"

    if not hr_email:
        logger.warning(f"Skipping job ID {job_id} ({company}): No destination email found.")
        return False

    # 1. Verify Resume Path (Optional - fallback if not found)
    resume_path = os.path.join(os.getcwd(), config.RESUME_PATH)
    has_resume = os.path.exists(resume_path)

    # 2. Build Subject and Body
    subject = config.EMAIL_SUBJECT_TEMPLATE.format(
        role=role,
        company=company,
        candidate_name=applicant_name
    )
    
    if custom_cover_letter:
        body = custom_cover_letter
    else:
        cover_letter_tpl = load_cover_letter()
        body = cover_letter_tpl.format(
            company=company,
            role=role,
            candidate_name=applicant_name
        )

    # 3. Setup MIMEMultipart
    msg = MIMEMultipart()
    from_addr = config.EMAIL or "Job Applicant <applicant@example.com>"
    msg['From'] = from_addr
    msg['To'] = hr_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    # 4. Attach Resume if present
    if has_resume:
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
            logger.warning(f"Could not attach resume {resume_path} to email: {exc}")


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
