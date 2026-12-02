"""
CLI Launcher for the 5-Worker Scraping & Enrichment Pipeline
Executes multi-platform crawl, deduplication, deep JD parsing, and email reporting.
"""

import os
import sys

if __name__ == "__main__":
    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    if project_root not in sys.path:
        sys.path.insert(0, project_root)

    from backend.engine.pipeline import run
    run()
