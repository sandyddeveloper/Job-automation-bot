import os
import sys
import argparse
import webbrowser
from loguru import logger

# Import config and database modules
try:
    from backend.engine import config
    from backend.app.db.crud import init_db, get_unapplied_jobs, mark_job_as_applied
    from backend.engine.notifiers.email_apply import send_application_email, load_cover_letter
except ImportError:
    import config
    from database.db import init_db, get_unapplied_jobs, mark_job_as_applied
    from notifier.email_apply import send_application_email, load_cover_letter

def copy_to_clipboard(text):
    """Copy text to clipboard using tkinter or ctypes (on Windows)."""
    try:
        import tkinter as tk
        r = tk.Tk()
        r.withdraw()
        r.clipboard_clear()
        r.clipboard_append(text)
        r.update() # necessary to keep clipboard contents after tk window is destroyed
        r.destroy()
        return True
    except Exception as e:
        logger.warning(f"Failed to copy to clipboard using tkinter: {e}")
        # Try a quick ctypes approach on Windows as fallback
        try:
            import ctypes
            # Open the clipboard
            if ctypes.windll.user32.OpenClipboard(None):
                ctypes.windll.user32.EmptyClipboard()
                # Allocate global memory (GMEM_MOVEABLE is 0x0002)
                h_mem = ctypes.windll.kernel32.GlobalAlloc(0x0002, len(text.encode('utf-8')) + 1)
                p_mem = ctypes.windll.kernel32.GlobalLock(h_mem)
                ctypes.cdll.msvcrt.strcpy(ctypes.c_char_p(p_mem), text.encode('utf-8'))
                ctypes.windll.kernel32.GlobalUnlock(h_mem)
                # Set clipboard data (CF_TEXT is 1)
                ctypes.windll.user32.SetClipboardData(1, h_mem)
                ctypes.windll.user32.CloseClipboard()
                return True
        except Exception as e2:
            logger.warning(f"Windows ctypes clipboard fallback failed: {e2}")
        return False

def print_apply_banner():
    """Display CLI header for job application execution."""
    if sys.platform == "win32":
        try:
            os.system("")
        except Exception:
            pass

    CYAN = "\033[96m"
    GREEN = "\033[92m"
    YELLOW = "\033[93m"
    MAGENTA = "\033[95m"
    BOLD = "\033[1m"
    RESET = "\033[0m"

    banner = f"""
{CYAN}{BOLD}===================================================================================={RESET}
{CYAN}{BOLD} 🤖 AUTOMATION JOB APPLICATION MODULE 🤖{RESET}
{MAGENTA}{BOLD} Developed with ❤️ by: sandyddeveloper{RESET}
{GREEN} Candidate: {config.CANDIDATE_NAME} | Role: {config.ROLE_DISPLAY_NAME} | Exp: 2 Years | Coverage: ALL TIERS{RESET}
{CYAN}{BOLD}===================================================================================={RESET}
"""
    print(banner)

def main(args_list=None):
    # Reconfigure stdout/stderr to handle UTF-8 printing on Windows/non-UTF8 systems
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

    print_apply_banner()

    parser = argparse.ArgumentParser(description="Apply to jobs in the database via email and company links.")
    parser.add_argument(
        "--apply", 
        action="store_true", 
        help="Actually apply. If not set, runs in dry-run mode unless confirmed interactively."
    )
    parser.add_argument(
        "--dry-run", 
        action="store_true", 
        help="Force a dry-run simulation of the applications."
    )
    parser.add_argument(
        "--yes", "-y",
        action="store_true",
        help="Skip confirmation prompt and send applications immediately (requires --apply)."
    )
    if args_list is not None:
        args = parser.parse_args(args_list)
    else:
        args = parser.parse_args()

    # Check if auto-apply is disabled via .env
    if not config.APPLY and not args.apply:
        print("\n" + "=" * 60)
        print("Auto-apply feature is currently disabled in .env (APPLY=false).")
        print("Skipping the application process alone.")
        print("To enable auto-apply, set APPLY=true in your .env file.")
        print("=" * 60 + "\n")
        logger.info("Auto-apply disabled via .env (APPLY=false). Skipping application process.")
        return

    # Initialize the database and execute migrations
    init_db()

    # Retrieve all unapplied jobs
    raw_unapplied = get_unapplied_jobs(email_only=False)
    
    try:
        from backend.engine.pipeline import filter_job
    except ImportError:
        from main import filter_job
    unapplied_jobs = [j for j in raw_unapplied if filter_job(j)]
    
    # Classify unapplied jobs across all tiers: MNC, Product, and Startup
    for j in unapplied_jobs:
        j["company_type"] = config.classify_company(j.get("company"), j.get("source"))
    
    email_jobs = [j for j in unapplied_jobs if j.get("hr_email")]
    link_jobs = [j for j in unapplied_jobs if not j.get("hr_email") and j.get("apply_link")]
    
    if not email_jobs and not link_jobs:
        print("\n" + "=" * 60)
        print("No unapplied jobs found in the database.")
        print("Tip: Run the scraper pipeline first with `python main.py` to extract new jobs.")
        print("=" * 60 + "\n")
        return

    if email_jobs:
        print("\n" + "=" * 60)
        print(f"FOUND {len(email_jobs)} JOBS FOR EMAIL APPLICATION (ALL TIERS: MNC, PRODUCT & STARTUPS):")
        print("=" * 60)
        for idx, job in enumerate(email_jobs, start=1):
            tag = f"[{job.get('company_type', 'Startup').upper()}]"
            print(f"[{idx}] {tag} {job.get('company')} | {job.get('role')} | Email: {job.get('hr_email')} (Source: {job.get('source')})")
        print("=" * 60 + "\n")

    if link_jobs:
        print("=" * 60)
        print(f"FOUND {len(link_jobs)} JOBS FOR WEBSITE/LINK APPLICATION (ALL TIERS: MNC, PRODUCT & STARTUPS):")
        print("=" * 60)
        for idx, job in enumerate(link_jobs, start=1):
            tag = f"[{job.get('company_type', 'Startup').upper()}]"
            print(f"[{idx}] {tag} {job.get('company')} | {job.get('role')} | Link: {job.get('apply_link')} (Source: {job.get('source')})")
        print("=" * 60 + "\n")

    # Determine mode
    is_dry_run = args.dry_run or (not args.apply)
    
    # If not explicitly dry-run or apply, ask the user interactively
    if not args.dry_run and not args.apply:
        print("How would you like to proceed?")
        print("1. Run a Dry-Run simulation (recommended first check)")
        print("2. Run actual applications (emails automatically, links interactively)")
        print("3. Exit")
        try:
            choice = input("Enter choice (1/2/3): ").strip()
        except KeyboardInterrupt:
            print("\nAborted.")
            sys.exit(0)
            
        if choice == "1":
            is_dry_run = True
        elif choice == "2":
            is_dry_run = False
        else:
            print("Exiting without taking action.")
            sys.exit(0)

    # Check for resume file existence
    resume_path = os.path.join(os.getcwd(), config.RESUME_PATH)
    if not os.path.exists(resume_path):
        print(f"\n[ERROR] Resume file not found at: {resume_path}")
        print("Please place your resume PDF there before applying.\n")
        sys.exit(1)

    # Double check if sending real applications and --yes wasn't specified
    if not is_dry_run and not args.yes:
        try:
            total_apps = len(email_jobs) + len(link_jobs)
            confirm = input(f"Are you sure you want to proceed with applying to {total_apps} jobs? (yes/no): ").strip().lower()
        except KeyboardInterrupt:
            print("\nAborted.")
            sys.exit(0)
        if confirm != "yes":
            print("Aborted. No actions were taken.")
            sys.exit(0)

    # Process applications
    email_success_count = 0
    email_fail_count = 0
    link_success_count = 0
    link_skip_count = 0
    
    applied_jobs = []
    skipped_jobs = []

    print(f"\nStarting {'DRY RUN' if is_dry_run else 'ACTUAL'} application process...\n")

    # 1. Process Email Applications
    if email_jobs:
        print(f"--- Processing {len(email_jobs)} Email Applications ---")
        for job in email_jobs:
            success = send_application_email(job, dry_run=is_dry_run)
            if success:
                email_success_count += 1
                applied_jobs.append(job)
            else:
                email_fail_count += 1
                skipped_jobs.append(job)

    # 2. Process Link Applications
    if link_jobs:
        print(f"\n--- Processing {len(link_jobs)} Website/Link Applications ---")
        for idx, job in enumerate(link_jobs, start=1):
            company = job.get("company") or "Unknown Company"
            role = job.get("role") or config.ROLE_DISPLAY_NAME
            link = job.get("apply_link")
            job_id = job.get("id")

            print(f"\n[{idx}/{len(link_jobs)}] {role} at {company}")
            print(f"Link: {link}")

            # Prepare cover letter text
            cover_letter_text = ""
            try:
                from notifier.email_apply import load_cover_letter
                cover_letter_tpl = load_cover_letter()
                cover_letter_text = cover_letter_tpl.format(
                    company=company,
                    role=role,
                    candidate_name=config.CANDIDATE_NAME
                )
            except Exception as e:
                logger.error(f"Error formatting cover letter: {e}")

            if is_dry_run:
                print(f"[DRY RUN] Would copy cover letter to clipboard and open browser link.")
                if cover_letter_text:
                    preview = "\n".join(cover_letter_text.splitlines()[:5])
                    print(f"--- Cover Letter Preview ---\n{preview}\n...")
                link_success_count += 1
                applied_jobs.append(job)
            else:
                # Open browser
                print("Opening link in browser...")
                webbrowser.open(link)

                # Copy to clipboard
                if cover_letter_text:
                    if copy_to_clipboard(cover_letter_text):
                        print("✓ Personalized cover letter has been copied to your clipboard (Ready to paste!).")
                    else:
                        print("✗ Failed to copy cover letter to clipboard automatically.")
                        print(f"--- Cover Letter Content ---\n{cover_letter_text}\n---------------------------")

                # Prompt user for action
                try:
                    ans = input("Have you submitted the application on the company site? (y/n/skip/quit): ").strip().lower()
                except KeyboardInterrupt:
                    print("\nQuit processing link applications.")
                    skipped_jobs.append(job)
                    for remaining_job in link_jobs[idx:]:
                        skipped_jobs.append(remaining_job)
                    break

                if ans in ["y", "yes"]:
                    from database.db import mark_job_as_applied
                    mark_job_as_applied(job_id)
                    link_success_count += 1
                    applied_jobs.append(job)
                    print("Marked as applied in database.")
                elif ans in ["q", "quit"]:
                    print("Exiting application process.")
                    skipped_jobs.append(job)
                    for remaining_job in link_jobs[idx:]:
                        skipped_jobs.append(remaining_job)
                    break
                elif ans in ["s", "skip"]:
                    link_skip_count += 1
                    skipped_jobs.append(job)
                    print("Skipped.")
                else:
                    link_skip_count += 1
                    skipped_jobs.append(job)
                    print("Marked as not applied (can apply later).")

    print("\n" + "=" * 60)
    print("APPLICATION PROCESS COMPLETE")
    print("=" * 60)
    print(f"Email Applications Processed: {len(email_jobs)}")
    print(f"  - Sent (or Dry Run OK):     {email_success_count}")
    print(f"  - Failed:                   {email_fail_count}")
    print(f"Link Applications Processed:  {link_success_count + link_skip_count}")
    print(f"  - Applied (or Dry Run OK):  {link_success_count}")
    print(f"  - Skipped/Pending:          {link_skip_count}")
    print("=" * 60 + "\n")

    # 3. Send Summary Email Report (if not dry run and we applied/skipped anything)
    if not is_dry_run and (applied_jobs or skipped_jobs):
        print("Sending application summary report email to your inbox...")
        try:
            from backend.engine.notifiers.email import send_applications_summary
        except ImportError:
            from notifier.email import send_applications_summary
            send_applications_summary(applied_jobs, skipped_jobs)
        except Exception as e:
            logger.error(f"Error sending applications summary report: {e}")

if __name__ == "__main__":
    main()
