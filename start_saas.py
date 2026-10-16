"""
Unified Runner for Job Automation SaaS Platform
Launches:
  1. FastAPI Backend (Port 2003) -> http://127.0.0.1:2003
  2. Next.js Frontend (Port 3000) -> http://localhost:3000
"""

import subprocess
import sys
import os
import time
import signal

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    frontend_dir = os.path.join(root_dir, "frontend")
    python_bin = sys.executable

    print("=" * 65)
    print("🚀 STARTING JOB AUTOMATION SAAS FULL-STACK PLATFORM")
    print("=" * 65)
    print("🔹 Backend:  FastAPI on http://127.0.0.1:2003 (Swagger: /docs)")
    print("🔹 Frontend: Next.js on http://localhost:3000")
    print("🔹 Database: SQLite (jobs.db) with 280+ parsed jobs")
    print("🔹 Scraper:  5-Worker ThreadPoolExecutor with live status")
    print("=" * 65)

    backend_cmd = [python_bin, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1", "--port", "2003", "--reload"]
    frontend_cmd = ["npm.cmd" if os.name == "nt" else "npm", "run", "dev"]

    print("\n[1/2] Launching Backend Process...")
    backend_proc = subprocess.Popen(backend_cmd, cwd=root_dir)

    print("[2/2] Launching Frontend Process...")
    frontend_proc = subprocess.Popen(frontend_cmd, cwd=frontend_dir)

    print("\n✅ Both servers are running! Press Ctrl+C anytime to stop.\n")

    def handle_exit(signum, frame):
        print("\n🛑 Shutting down servers gracefully...")
        try:
            backend_proc.terminate()
            frontend_proc.terminate()
        except Exception:
            pass
        sys.exit(0)

    signal.signal(signal.SIGINT, handle_exit)
    signal.signal(signal.SIGTERM, handle_exit)

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        handle_exit(None, None)

if __name__ == "__main__":
    main()
