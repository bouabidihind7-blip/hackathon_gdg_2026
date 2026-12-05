import base64
import hashlib
import hmac
import json
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).with_name(".env"))

app = FastAPI(title="MINDIX API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


def _base64_url_encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def _create_dashboard_token(secret: str, dashboard_id: int) -> str:
    header = _base64_url_encode(
        json.dumps(
            {"alg": "HS256", "typ": "JWT"},
            separators=(",", ":"),
        ).encode("utf-8")
    )
    payload = _base64_url_encode(
        json.dumps(
            {
                "resource": {"dashboard": dashboard_id},
                "params": {},
                "exp": int(time.time()) + 600,
            },
            separators=(",", ":"),
        ).encode("utf-8")
    )
    signing_input = f"{header}.{payload}"
    signature = hmac.new(
        secret.encode("utf-8"),
        signing_input.encode("ascii"),
        hashlib.sha256,
    ).digest()
    return f"{signing_input}.{_base64_url_encode(signature)}"


@app.get("/api/metabase/dashboard-token")
def get_metabase_dashboard_token() -> dict[str, str]:
    secret = os.getenv("METABASE_EMBEDDING_SECRET_KEY", "").strip()
    metabase_url = os.getenv("METABASE_URL", "http://localhost:3000").rstrip("/")
    raw_dashboard_id = os.getenv("METABASE_DASHBOARD_ID", "").strip()

    if not secret or secret == "replace_with_the_secret_from_metabase":
        raise HTTPException(
            status_code=503,
            detail="Metabase embedding is not configured on the backend.",
        )

    try:
        dashboard_id = int(raw_dashboard_id)
    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail="METABASE_DASHBOARD_ID must be a positive integer.",
        ) from error

    if dashboard_id < 1:
        raise HTTPException(
            status_code=503,
            detail="METABASE_DASHBOARD_ID must be a positive integer.",
        )

    return {
        "token": _create_dashboard_token(secret, dashboard_id),
        "instance_url": metabase_url,
    }
