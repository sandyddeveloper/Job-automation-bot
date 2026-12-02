"""
Standalone Launcher for FastAPI Job Automation SaaS API Server
Runs on: http://127.0.0.1:2003
Swagger Docs: http://127.0.0.1:2003/docs
"""

import os
import sys
import uvicorn

if __name__ == "__main__":
    # Ensure project root is in sys.path
    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    if project_root not in sys.path:
        sys.path.insert(0, project_root)

    print("=" * 60)
    print(">> Starting Job Automation SaaS Backend Server (Port 2003)")
    print(">> Swagger Docs:  http://127.0.0.1:2003/docs")
    print(">> Health Check:  http://127.0.0.1:2003/health")
    print("=" * 60)
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=2003, reload=True)
