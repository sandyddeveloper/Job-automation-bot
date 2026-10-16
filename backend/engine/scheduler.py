from apscheduler.schedulers.blocking import BlockingScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime
import logging

try:
    from backend.engine.pipeline import run
except ImportError:
    from main import run


# ==============================
# Logging
# ==============================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

logger = logging.getLogger(__name__)


# ==============================
# Scheduled Job
# ==============================

def scheduled_job():
    logger.info("=" * 60)
    logger.info("Starting Daily Job Alert")
    logger.info(f"Time : {datetime.now()}")

    try:
        run()
        logger.info("Job completed successfully.")

    except Exception as e:
        logger.exception(f"Job failed : {e}")

    logger.info("=" * 60)


# ==============================
# Scheduler
# ==============================

scheduler = BlockingScheduler(
    timezone="Asia/Kolkata"
)

scheduler.add_job(
    scheduled_job,
    trigger=CronTrigger(
        hour=7,
        minute=0
    ),
    id="daily_job_alert",
    replace_existing=True,
)

# testing
# scheduler.add_job(
#     scheduled_job,
#     trigger="interval",
#     minutes=1,
# )
# ==============================
# Main
# ==============================

if __name__ == "__main__":

    logger.info("Automation Scheduler Started")
    logger.info("Waiting for 07:00 AM every day...")

    try:
        scheduler.start()

    except (KeyboardInterrupt, SystemExit):
        logger.info("Scheduler Stopped")