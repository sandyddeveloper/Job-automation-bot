import uvicorn
import os
import sys

if __name__ == "__main__":
    # Ensure current directory is in sys.path
    sys.path.insert(0, os.path.abspath("."))
    print("=" * 60)
    print("🚀 Starting Job Automation SaaS Backend API Server")
    print("📖 Interactive Swagger Documentation: http://127.0.0.1:2003/docs")
    print("📊 Interactive ReDoc Documentation:   http://127.0.0.1:2003/redoc")
    print("⚡ Health Endpoint:                   http://127.0.0.1:2003/health")
    print("=" * 60)
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=2003, reload=True)
