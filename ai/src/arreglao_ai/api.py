from __future__ import annotations

from typing import Any

from fastapi import Body, FastAPI

from .llm import OpenAICompatibleClient
from .service import AIService


def create_app(service: AIService | None = None) -> FastAPI:
    """Build the internal HTTP adapter around the existing AIService.

    The backend service-request module calls these routes directly. The routes
    return the same success/error envelope used by the CLI and tests, always
    with HTTP 200 for a processed request so the caller can branch on `ok`.
    """
    app = FastAPI(
        title="Arreglao AI Service",
        version="0.1.0",
        description="Internal HTTP adapter for the Arreglao AI contracts.",
    )
    ai_service = service or AIService(OpenAICompatibleClient())

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/damage-classification")
    def damage_classification(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
        return ai_service.classify_damage(payload).model_dump(mode="json")

    @app.post("/price-estimate")
    def price_estimate(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
        return ai_service.estimate_price(payload).model_dump(mode="json")

    return app


app = create_app()
