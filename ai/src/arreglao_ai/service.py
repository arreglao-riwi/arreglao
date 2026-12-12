from __future__ import annotations

import json
import logging
import re
import time
from typing import Type, TypeVar

from pydantic import BaseModel, ValidationError

from .assets import (
    PROMPT_VERSION,
    SCHEMA_VERSION,
    build_user_message,
    render_system_prompt,
)
from .fallbacks import fallback_for
from .llm import LLMClient
from .models import (
    DamageClassification,
    DamageInput,
    ErrorCode,
    ErrorDetail,
    ErrorEnvelope,
    Feature,
    PriceEstimate,
    PriceInput,
    ResponseMeta,
    ReviewInput,
    ReviewSummary,
    SuccessEnvelope,
)

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

_ERROR_MESSAGES = {
    ErrorCode.INVALID_INPUT: "Input did not match the expected schema.",
    ErrorCode.INVALID_MODEL_OUTPUT: "Model output did not match the expected JSON schema.",
    ErrorCode.MODEL_TIMEOUT: "The model call timed out.",
    ErrorCode.MODEL_ERROR: "The model call failed.",
    ErrorCode.UNKNOWN: "An unknown error occurred.",
}


def extract_json(text: str) -> str:
    """Extract a single JSON object from a model response.

    Handles accidental markdown fences and surrounding prose, but still
    rejects responses that do not contain an object.
    """
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1 or end < start:
        raise ValueError("No JSON object found in model output")

    return cleaned[start : end + 1]


class AIService:
    """Orchestrates one feature call: validate input, call model, validate output."""

    def __init__(self, llm: LLMClient):
        self.llm = llm

    def classify_damage(
        self, raw_input: dict
    ) -> SuccessEnvelope[DamageClassification] | ErrorEnvelope:
        return self._run(
            feature=Feature.DAMAGE_CLASSIFICATION,
            prompt_name="damage_classification",
            schema_name="damage_classification",
            input_model=DamageInput,
            output_model=DamageClassification,
            raw_input=raw_input,
        )

    def estimate_price(
        self, raw_input: dict
    ) -> SuccessEnvelope[PriceEstimate] | ErrorEnvelope:
        return self._run(
            feature=Feature.PRICE_ESTIMATE,
            prompt_name="price_estimate",
            schema_name="price_estimate",
            input_model=PriceInput,
            output_model=PriceEstimate,
            raw_input=raw_input,
        )

    def summarize_reviews(
        self, raw_input: dict
    ) -> SuccessEnvelope[ReviewSummary] | ErrorEnvelope:
        return self._run(
            feature=Feature.REVIEW_SUMMARY,
            prompt_name="review_summary",
            schema_name="review_summary",
            input_model=ReviewInput,
            output_model=ReviewSummary,
            raw_input=raw_input,
        )

    def _run(
        self,
        feature: Feature,
        prompt_name: str,
        schema_name: str,
        input_model: Type[BaseModel],
        output_model: Type[T],
        raw_input: dict,
    ) -> SuccessEnvelope[T] | ErrorEnvelope:
        started = time.perf_counter()

        try:
            parsed_input = input_model.model_validate(raw_input)
        except ValidationError:
            return self._error(
                feature=feature,
                code=ErrorCode.INVALID_INPUT,
                started=started,
                retryable=False,
                with_fallback=False,
            )

        system_prompt = render_system_prompt(prompt_name, schema_name)
        user_message = build_user_message(parsed_input.model_dump(mode="json"))

        try:
            raw_output = self.llm.complete(system_prompt, user_message)
        except TimeoutError:
            logger.warning("ai_feature_failed feature=%s code=MODEL_TIMEOUT", feature.value)
            return self._error(
                feature=feature,
                code=ErrorCode.MODEL_TIMEOUT,
                started=started,
                retryable=True,
                with_fallback=True,
            )
        except Exception:
            logger.exception("ai_feature_failed feature=%s code=MODEL_ERROR", feature.value)
            return self._error(
                feature=feature,
                code=ErrorCode.MODEL_ERROR,
                started=started,
                retryable=True,
                with_fallback=True,
            )

        try:
            payload = json.loads(extract_json(raw_output))
            data = output_model.model_validate(payload)
        except (json.JSONDecodeError, ValueError, ValidationError):
            logger.warning(
                "ai_feature_failed feature=%s code=INVALID_MODEL_OUTPUT", feature.value
            )
            return self._error(
                feature=feature,
                code=ErrorCode.INVALID_MODEL_OUTPUT,
                started=started,
                retryable=True,
                with_fallback=True,
            )

        return SuccessEnvelope(
            data=data,
            meta=self._meta(feature, started),
        )

    def _meta(self, feature: Feature, started: float) -> ResponseMeta:
        return ResponseMeta(
            feature=feature,
            model=self.llm.name,
            prompt_version=PROMPT_VERSION,
            schema_version=SCHEMA_VERSION,
            latency_ms=int((time.perf_counter() - started) * 1000),
        )

    def _error(
        self,
        feature: Feature,
        code: ErrorCode,
        started: float,
        retryable: bool,
        with_fallback: bool,
    ) -> ErrorEnvelope:
        return ErrorEnvelope(
            error=ErrorDetail(
                code=code,
                message=_ERROR_MESSAGES[code],
                retryable=retryable,
                fallback=fallback_for(feature) if with_fallback else None,
            ),
            meta=self._meta(feature, started),
        )
