from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .llm import FakeLLM, OpenAICompatibleClient
from .service import AIService

SAMPLE_OUTPUTS = {
    "damage": json.dumps(
        {
            "category": "air_conditioning",
            "subcategory": "cooling_and_leak",
            "severity": "medium",
            "summary": "La unidad de aire acondicionado no enfría y presenta una fuga de agua; requiere revisión técnica.",
            "safety_risk": False,
            "requires_visit": True,
            "confidence": 0.86,
            "evidence": ["no enfría", "gotea agua", "agua acumulada"],
        }
    ),
    "price": json.dumps(
        {
            "currency": "COP",
            "min": 140000,
            "max": 220000,
            "rationale": "El rango se apoya en tres trabajos previos de plomería en la zona y en una urgencia media; la fuga bajo el lavamanos suele requerir mano de obra y materiales menores.",
            "confidence": 0.74,
            "factors": ["historical_prices", "zone", "urgency", "complexity"],
            "disclaimer": "Rango estimado, no es una cotización final.",
        }
    ),
    "review": json.dumps(
        {
            "summary": "El técnico tiene comentarios positivos por puntualidad, limpieza y trato. La única objeción es la demora en responder mensajes.",
            "sentiment": "positive",
            "pros": ["puntualidad", "limpieza", "trato cordial"],
            "cons": ["demora en responder"],
            "red_flags": [],
            "confidence": 0.84,
        }
    ),
}

_FEATURES = {
    "damage": ("classify_damage", "damage_input.json"),
    "price": ("estimate_price", "price_input.json"),
    "review": ("summarize_reviews", "review_input.json"),
}


def _read_input(path: Path | None) -> dict:
    if path is not None:
        return json.loads(path.read_text(encoding="utf-8"))
    return json.loads(sys.stdin.buffer.read().decode("utf-8"))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Run an Arreglao AI feature prototype and print the response envelope."
    )
    parser.add_argument("feature", choices=sorted(_FEATURES))
    parser.add_argument("--input", "-i", type=Path, help="Path to the input JSON. Defaults to stdin.")
    parser.add_argument(
        "--fake",
        action="store_true",
        help="Use a canned model response. No API key needed.",
    )
    parser.add_argument("--pretty", action="store_true", help="Pretty-print the JSON envelope.")
    args = parser.parse_args(argv)

    raw_input = _read_input(args.input)
    method_name, _ = _FEATURES[args.feature]
    llm = FakeLLM(SAMPLE_OUTPUTS[args.feature]) if args.fake else OpenAICompatibleClient()
    service = AIService(llm)
    result = getattr(service, method_name)(raw_input)

    indent = 2 if args.pretty else None
    print(result.model_dump_json(indent=indent))
    return 0 if result.ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
