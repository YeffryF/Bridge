from pathlib import Path

from fastapi.staticfiles import StaticFiles

from .main import app

frontend = Path(__file__).resolve().parents[1] / "dist"
app.mount("/", StaticFiles(directory=frontend, html=True), name="frontend")
