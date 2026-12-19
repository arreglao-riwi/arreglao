import json
from pathlib import Path

from fastapi.testclient import TestClient

from arreglao_ai.api import create_app
from arreglao_ai.llm import FakeLLM
from arreglao_ai.service import AIService

FIXTURES = Path(__file__).parent / "fixtures"


def fixture(name: str) -> dict:
    return json.loads((FIXTURES / name).read_text(encoding="utf-8"))


def client_for(output: dict | str | Exception) -> TestClient:
    response = output if isinstance(output, str) or isinstance(output, Exception) else json.dumps(output)
    return TestClient(create_app(AIService(FakeLLM(response))))


def test_health_endpoint():
    response = client_for("{}").get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_damage_classification_endpoint_accepts_backend_payload():
    client = client_for(fixture("damage_output.json"))
    payload = {
        "description": "Hay una fuga debajo del lavamanos.",
        "image_observations": [],
        "locale": "es-CO",
    }

    response = client.post("/damage-classification", json=payload)

    assert response.status_code == 200
    body = response.json()
    assert body["ok"] is True
    assert body["meta"]["feature"] == "damage_classification"
    assert set(body["meta"]) == {
        "feature",
        "model",
        "prompt_version",
        "schema_version",
        "latency_ms",
        "request_id",
    }
    assert body["data"]["category"] == "air_conditioning"


def test_price_estimate_endpoint_accepts_backend_payload():
    client = client_for(fixture("price_output.json"))
    payload = {
        "category": "Plomería",
        "description": "Hay una fuga debajo del lavamanos.",
        "zone": "Barranquilla - Riomar / Alto Prado",
        "urgency": "medium",
        "historical_prices": [
            {"amount": 150000, "currency": "COP", "source": "historical_pricing"}
        ],
        "locale": "es-CO",
    }

    response = client.post("/price-estimate", json=payload)

    assert response.status_code == 200
    body = response.json()
    assert body["ok"] is True
    assert body["meta"]["feature"] == "price_estimate"
    assert body["data"]["min"] == 140000
    assert body["data"]["max"] == 220000


def test_invalid_input_returns_envelope_without_model_call():
    client = client_for(fixture("damage_output.json"))

    response = client.post("/damage-classification", json={"description": "x"})

    assert response.status_code == 200
    body = response.json()
    assert body["ok"] is False
    assert body["error"]["code"] == "INVALID_INPUT"
    assert body["error"]["fallback"] is None


def test_model_error_returns_fallback_envelope():
    client = client_for(RuntimeError("provider down"))

    response = client.post("/damage-classification", json=fixture("damage_input.json"))

    assert response.status_code == 200
    body = response.json()
    assert body["ok"] is False
    assert body["error"]["code"] == "MODEL_ERROR"
    assert body["error"]["fallback"] is not None
    assert body["error"]["fallback"]["confidence"] == 0
