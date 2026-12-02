"""
Job Automation Platform - Master Runner
Launches both Backend API (Port 2003) and Next.js Web UI (Port 3000).

Usage:
  python run.py           # Launch full-stack (Backend + UI)
  python run.py --backend # Launch FastAPI Backend alone
  python run.py --ui      # Launch Next.js UI alone
  python run.py --engine  # Run 5-worker scraping pipeline in CLI
"""

import sys
import os
import subprocess
import time
import signal

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    ui_dir = os.path.join(root_dir, "ui")
    
    # Auto-detect project virtual environment python
    venv_python = os.path.join(root_dir, ".venv", "Scripts", "python.exe") if os.name == "nt" else os.path.join(root_dir, ".venv", "bin", "python")
    python_bin = venv_python if os.path.exists(venv_python) else sys.executable

    args = sys.argv[1:]

    # Engine CLI mode
    if "--engine" in args or "-e" in args:
        print(">> Running 5-Worker Scraping & Enrichment Pipeline...")
        subprocess.run([python_bin, "backend/engine/run.py"], cwd=root_dir)
        return

    # Backend alone mode
    if "--backend" in args or "-b" in args:
        print(">> Running FastAPI Backend on http://127.0.0.1:2003...")
        subprocess.run([python_bin, "backend/run.py"], cwd=root_dir)
        return

    # UI alone mode
    if "--ui" in args or "-u" in args:
        print(">> Running Next.js Web UI on http://localhost:3000...")
        npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
        subprocess.run([npm_cmd, "run", "dev"], cwd=ui_dir)
        return

    # Default: Run Full-Stack (Backend + UI)
    print("=" * 65)
    print(">> STARTING JOB AUTOMATION FULL-STACK PLATFORM")
    print("=" * 65)
    print("[*] Backend:  http://127.0.0.1:2003 (Swagger: /docs)")
    print("[*] Web UI:   http://localhost:3000")
    print("[*] Database: backend/data/jobs.db (280+ active jobs)")
    print("=" * 65)

    backend_cmd = [python_bin, "backend/run.py"]
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    ui_cmd = [npm_cmd, "run", "dev"]

    print("\n[1/2] Launching Backend Server (FastAPI on Port 2003)...")
    backend_proc = subprocess.Popen(backend_cmd, cwd=root_dir)

    print("[2/2] Launching Web UI Server (Next.js on Port 3000)...")
    ui_proc = subprocess.Popen(ui_cmd, cwd=ui_dir)

    print("\n[+] Both servers are online! Press Ctrl+C anytime to stop.\n")

    def handle_exit(signum, frame):
        print("\n[!] Shutting down servers gracefully...")
        try:
            backend_proc.terminate()
            ui_proc.terminate()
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
