from __future__ import annotations

from .models import (
    DamageCategory,
    DamageClassification,
    Feature,
    PriceEstimate,
    ReviewSummary,
    Sentiment,
    Severity,
)


def _damage_fallback() -> DamageClassification:
    return DamageClassification(
        category=DamageCategory.OTHER,
        subcategory="unknown",
        severity=Severity.MEDIUM,
        summary=(
            "No se pudo clasificar el daño con suficiente confianza. "
            "Se requiere revisión humana."
        ),
        safety_risk=True,
        requires_visit=True,
        confidence=0.0,
        evidence=[],
    )


def _price_fallback() -> PriceEstimate:
    return PriceEstimate(
        currency="COP",
        min=0,
        max=0,
        rationale=(
            "No se pudo estimar un rango confiable con la información disponible. "
            "Se requiere evaluación humana."
        ),
        confidence=0.0,
        factors=["insufficient_data"],
        disclaimer="Rango no disponible. No usar como cotización.",
    )


def _review_fallback() -> ReviewSummary:
    return ReviewSummary(
        summary=(
            "No se pudo resumir las reseñas con suficiente confianza. "
            "Se requiere revisión humana."
        ),
        sentiment=Sentiment.NEUTRAL,
        pros=[],
        cons=[],
        red_flags=["summary_failed"],
        confidence=0.0,
    )


def fallback_for(feature: Feature) -> dict:
    """Return a schema-valid safe default for a failed model call."""
    if feature is Feature.DAMAGE_CLASSIFICATION:
        return _damage_fallback().model_dump(mode="json")
    if feature is Feature.PRICE_ESTIMATE:
        return _price_fallback().model_dump(mode="json")
    if feature is Feature.REVIEW_SUMMARY:
        return _review_fallback().model_dump(mode="json")
    raise ValueError(f"Unknown feature: {feature}")
