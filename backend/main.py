import base64
import hashlib
import hmac
import json
import logging
import os
import re
import sys
import time
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator, model_validator

load_dotenv(Path(__file__).with_name(".env"))
logger = logging.getLogger(__name__)

app = FastAPI(title="MINDIX API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class AssessmentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    field_of_study: str = Field(default="", max_length=120)
    career_goal: str = Field(default="", max_length=120)
    study_level: str = Field(default="", max_length=80)
    experience_level: str = Field(default="", max_length=80)
    current_skills: list[str] = Field(default_factory=list, max_length=20)
    learning_goal: str = Field(default="", max_length=300)
    cognitive_profiles: list[Literal["Dyslexie", "TDAH", "Autisme"]] = Field(default_factory=list, max_length=3)

    @model_validator(mode="after")
    def require_domain_or_career(self) -> "AssessmentRequest":
        if not self.field_of_study.strip() and not self.career_goal.strip():
            raise ValueError("Renseignez un domaine d’études ou un métier pour personnaliser le test.")
        return self


class AssessmentQuestion(BaseModel):
    competency: str = Field(min_length=1, max_length=120)
    prompt: str = Field(min_length=1, max_length=800)
    choices: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    explanation: str = Field(min_length=1, max_length=1000)

    @field_validator("choices")
    @classmethod
    def require_nonempty_choices(cls, choices: list[str]) -> list[str]:
        if any(not choice.strip() for choice in choices):
            raise ValueError("Each answer choice must contain text.")
        return choices


class CompetencyAssessment(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    introduction: str = Field(min_length=1, max_length=500)
    questions: list[AssessmentQuestion] = Field(min_length=5, max_length=5)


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


@app.post("/api/assessment/generate", response_model=CompetencyAssessment)
def generate_competency_assessment_endpoint(payload: AssessmentRequest) -> CompetencyAssessment:
    if not os.getenv("GOOGLE_API_KEY", "").strip():
        raise HTTPException(
            status_code=503,
            detail="L’agent IA n’est pas configuré. Ajoutez GOOGLE_API_KEY dans backend/.env.",
        )

    agent_dir = Path(__file__).resolve().parents[1] / "ai-agents"
    if str(agent_dir) not in sys.path:
        sys.path.insert(0, str(agent_dir))

    try:
        from agent_schema import generate_competency_assessment

        context = payload.model_dump()
        raw_response = generate_competency_assessment(context)
        cleaned_response = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_response.strip(), flags=re.IGNORECASE)
        quiz_data = json.loads(cleaned_response)
        return CompetencyAssessment.model_validate(quiz_data)
    except (json.JSONDecodeError, ValidationError) as error:
        logger.exception("Agent returned an invalid competency quiz")
        raise HTTPException(
            status_code=502,
            detail="L’agent a produit un test incomplet. Réessayez la génération.",
        ) from error
    except ImportError as error:
        logger.exception("AI agent dependencies are not installed")
        raise HTTPException(
            status_code=503,
            detail="Les dépendances de l’agent IA ne sont pas installées. Installez backend/requirements.txt.",
        ) from error
    except Exception as error:
        logger.exception("Competency quiz generation failed")
        raise HTTPException(
            status_code=502,
            detail="Impossible de joindre l’agent IA. Vérifiez la clé API et réessayez.",
        ) from error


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
