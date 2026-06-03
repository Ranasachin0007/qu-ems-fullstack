import sys
import os
import traceback
from fastapi import FastAPI
from fastapi.responses import PlainTextResponse

app = FastAPI()

try:
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from backend.app.main import app as main_app
    app.mount("/api", main_app)
except Exception as e:
    err_msg = traceback.format_exc()
    @app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
    async def catch_all(path: str):
        return PlainTextResponse(f"Startup Error:\n{err_msg}", status_code=500)
