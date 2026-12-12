from __future__ import annotations

from enum import Enum
from typing import Generic, Literal, TypeVar
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, model_validator

T = TypeVar("T")


class StrictModel(BaseModel):
    """Base model: reject unknown fields and trim strings."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Feature(str, Enum):
    DAMAGE_CLASSIFICATION = "damage_classification"
    PRICE_ESTIMATE = "price_estimate"
    REVIEW_SUMMARY = "review_summary"


class DamageCategory(str, Enum):
    AIR_CONDITIONING = "air_conditioning"
    PLUMBING = "plumbing"
    ELECTRICAL = "electrical"
    APPLIANCE = "appliance"
    STRUCTURAL = "structural"
    GAS = "gas"
    OTHER = "other"


class Severity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Sentiment(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"
    MIXED = "mixed"


class ErrorCode(str, Enum):
    INVALID_INPUT = "INVALID_INPUT"
    INVALID_MODEL_OUTPUT = "INVALID_MODEL_OUTPUT"
    MODEL_TIMEOUT = "MODEL_TIMEOUT"
    MODEL_ERROR = "MODEL_ERROR"
    UNKNOWN = "UNKNOWN"


class DamageInput(StrictModel):
    description: str = Field(min_length=5, max_length=2000)
    image_observations: list[str] = Field(default_factory=list, max_length=10)
    category_hint: str | None = Field(default=None, max_length=80)
    locale: str = Field(default="es-CO", max_length=10)


class DamageClassification(StrictModel):
    category: DamageCategory
    subcategory: str = Field(min_length=2, max_length=80)
    severity: Severity
    summary: str = Field(min_length=10, max_length=400)
    safety_risk: bool
    requires_visit: bool
    confidence: float = Field(ge=0, le=1)
    evidence: list[str] = Field(default_factory=list, max_length=5)


class HistoricalPrice(StrictModel):
    amount: float = Field(ge=0)
    currency: Literal["COP"] = "COP"
    source: str | None = Field(default=None, max_length=120)


class PriceInput(StrictModel):
    category: str = Field(min_length=2, max_length=80)
    description: str = Field(min_length=5, max_length=2000)
    zone: str = Field(min_length=2, max_length=80)
    urgency: Literal["low", "medium", "high"] = "medium"
    historical_prices: list[HistoricalPrice] = Field(default_factory=list, max_length=20)
    locale: str = Field(default="es-CO", max_length=10)


class PriceEstimate(StrictModel):
    currency: Literal["COP"] = "COP"
    min: float = Field(ge=0)
    max: float = Field(ge=0)
    rationale: str = Field(min_length=20, max_length=600)
    confidence: float = Field(ge=0, le=1)
    factors: list[str] = Field(min_length=1, max_length=6)
    disclaimer: str = Field(min_length=10, max_length=200)

    @model_validator(mode="after")
    def validate_range(self) -> "PriceEstimate":
        if self.max < self.min:
            raise ValueError("max must be greater than or equal to min")
        return self


class ReviewItem(StrictModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=1, max_length=2000)


class ReviewInput(StrictModel):
    reviews: list[ReviewItem] = Field(min_length=1, max_length=50)
    technician_name: str | None = Field(default=None, max_length=80)
    locale: str = Field(default="es-CO", max_length=10)


class ReviewSummary(StrictModel):
    summary: str = Field(min_length=20, max_length=600)
    sentiment: Sentiment
    pros: list[str] = Field(max_length=5)
    cons: list[str] = Field(max_length=5)
    red_flags: list[str] = Field(max_length=5)
    confidence: float = Field(ge=0, le=1)


class ResponseMeta(StrictModel):
    feature: Feature
    model: str
    prompt_version: str
    schema_version: str
    latency_ms: int = Field(ge=0)
    request_id: str = Field(default_factory=lambda: str(uuid4()))


class ErrorDetail(StrictModel):
    code: ErrorCode
    message: str
    retryable: bool
    fallback: dict | None = None


class SuccessEnvelope(StrictModel, Generic[T]):
    ok: Literal[True] = True
    data: T
    meta: ResponseMeta


class ErrorEnvelope(StrictModel):
    ok: Literal[False] = False
    error: ErrorDetail
    meta: ResponseMeta


AIResponse = SuccessEnvelope[T] | ErrorEnvelope
