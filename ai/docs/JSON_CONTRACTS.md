# AI JSON contracts — US-9

This document is the integration contract between the AI prototype and the backend. The backend should never parse free-form model text. It branches on `ok` and validates the payload with the same JSON Schemas.

## Envelope

### Success

```json
{
  "ok": true,
  "data": {
    "category": "air_conditioning",
    "subcategory": "cooling_and_leak",
    "severity": "medium",
    "summary": "La unidad de aire acondicionado no enfría y presenta una fuga de agua; requiere revisión técnica.",
    "safety_risk": false,
    "requires_visit": true,
    "confidence": 0.86,
    "evidence": ["no enfría", "gotea agua"]
  },
  "meta": {
    "feature": "damage_classification",
    "model": "gpt-4.1-mini",
    "prompt_version": "1.0.0",
    "schema_version": "1.0.0",
    "latency_ms": 812,
    "request_id": "2f1c9a3e-7b2a-4f0e-9d1c-3a5b7c9d1e2f"
  }
}
```

### Failure

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_MODEL_OUTPUT",
    "message": "Model output did not match the expected JSON schema.",
    "retryable": true,
    "fallback": {
      "category": "other",
      "subcategory": "unknown",
      "severity": "medium",
      "summary": "No se pudo clasificar el daño con suficiente confianza. Se requiere revisión humana.",
      "safety_risk": true,
      "requires_visit": true,
      "confidence": 0.0,
      "evidence": []
    }
  },
  "meta": {
    "feature": "damage_classification",
    "model": "gpt-4.1-mini",
    "prompt_version": "1.0.0",
    "schema_version": "1.0.0",
    "latency_ms": 812,
    "request_id": "2f1c9a3e-7b2a-4f0e-9d1c-3a5b7c9d1e2f"
  }
}
```

## Error codes

| Code | Retryable | When it happens | Backend behavior |
|---|---|---|---|
| `INVALID_INPUT` | No | The request does not match the input model | Return 400; do not retry |
| `INVALID_MODEL_OUTPUT` | Yes | The model returned malformed JSON or failed schema validation | Retry once with the same prompt; otherwise use `fallback` |
| `MODEL_TIMEOUT` | Yes | The provider exceeded the timeout | Retry with backoff; otherwise use `fallback` |
| `MODEL_ERROR` | Yes | Provider/network error | Retry with backoff; otherwise use `fallback` |
| `UNKNOWN` | No | Unmapped failure | Log and escalate |

`fallback` is always a schema-valid object with `confidence: 0.0`. The backend may choose to show it labeled as “estimated pending review” or discard it. Never present it as a confident result.

## Feature 1 — Damage classification

Schema: `src/arreglao_ai/schemas/damage_classification.schema.json`

| Field | Type | Required | Notes |
|---|---|---|---|
| `category` | enum | Yes | `air_conditioning`, `plumbing`, `electrical`, `appliance`, `structural`, `gas`, `other` |
| `subcategory` | string 2–80 | Yes | Short, concrete label |
| `severity` | enum | Yes | `low`, `medium`, `high` |
| `summary` | string 10–400 | Yes | Spanish, neutral |
| `safety_risk` | boolean | Yes | True for gas, exposed wiring, water near electricity, structural risk |
| `requires_visit` | boolean | Yes | Conservative default when evidence is thin |
| `confidence` | number 0–1 | Yes | Below 0.5 means low confidence |
| `evidence` | string[] max 5 | No | Short phrases from the input |

Input model: `DamageInput` → `description`, `image_observations`, `category_hint`, `locale`.

## Feature 2 — Price estimate

Schema: `src/arreglao_ai/schemas/price_estimate.schema.json`

| Field | Type | Required | Notes |
|---|---|---|---|
| `currency` | const `COP` | Yes | Colombian pesos |
| `min` | number ≥ 0 | Yes | Must be ≤ `max` (application validator) |
| `max` | number ≥ 0 | Yes | Must be ≥ `min` |
| `rationale` | string 20–600 | Yes | Explain the range with provided factors |
| `confidence` | number 0–1 | Yes | No history ⇒ below 0.5 |
| `factors` | string[] 1–6 | Yes | `zone`, `urgency`, `historical_prices`, `complexity`, `missing_history` |
| `disclaimer` | string 10–200 | Yes | Must say it is not a final quote |

Input model: `PriceInput` → `category`, `description`, `zone`, `urgency`, `historical_prices`, `locale`.

## Feature 3 — Review summary

Schema: `src/arreglao_ai/schemas/review_summary.schema.json`

| Field | Type | Required | Notes |
|---|---|---|---|
| `summary` | string 20–600 | Yes | Spanish, 2–3 neutral sentences |
| `sentiment` | enum | Yes | `positive`, `neutral`, `negative`, `mixed` |
| `pros` | string[] max 5 | Yes | Supported by at least one review; empty array allowed |
| `cons` | string[] max 5 | Yes | Supported by at least one review; empty array allowed |
| `red_flags` | string[] max 5 | Yes | `no_show`, `overcharging`, `safety`, `harassment`, `property_damage`, `summary_failed` |
| `confidence` | number 0–1 | Yes | Drops when reviews are few or ambiguous |

Input model: `ReviewInput` → `reviews` (`rating` 1–5, `comment`), `technician_name`, `locale`.

## Versioning

- `PROMPT_VERSION` lives in `src/arreglao_ai/assets.py`; bump it on any behavior change.
- `SCHEMA_VERSION` lives in the same file; bump it on any field change.
- The backend must persist `prompt_version`, `schema_version`, `model`, and `request_id` with each result.
- Do not silently change a schema in place. Add a new version and migrate the consumer.

## HTTP transport (US-18 handoff)

The FastAPI adapter in `src/arreglao_ai/api.py` exposes the routes the NestJS service-request module calls:

| Method | Path | Input | Output |
|---|---|---|---|
| `GET` | `/health` | — | `{"status":"ok"}` |
| `POST` | `/damage-classification` | `DamageInput` JSON | `SuccessEnvelope<DamageClassification>` or `ErrorEnvelope` |
| `POST` | `/price-estimate` | `PriceInput` JSON | `SuccessEnvelope<PriceEstimate>` or `ErrorEnvelope` |

The endpoints return HTTP 200 for any processed request, including `ok: false`. The backend branches on `ok`. Malformed JSON that FastAPI rejects before the handler can still return 422; the NestJS gateway treats any non-2xx as a transport failure and uses its own fallback.

Run locally:

```powershell
.\.venv\Scripts\python.exe -m pip install -e ".[server,dev]"
$env:AI_BASE_URL = "https://api.openai.com/v1"
$env:AI_API_KEY = "..."
$env:AI_MODEL = "gpt-4.1-mini"
.\.venv\Scripts\python.exe -m uvicorn arreglao_ai.api:app --host 127.0.0.1 --port 8000
```

The NestJS branch `feat/service-request-classification` calls `/damage-classification` and `/price-estimate`, sends `image_observations: []`, and maps only `air_conditioning`, `plumbing`, and `electrical` to database categories. The classifier keeps the other enum values for honest triage; the backend treats them as unsupported (`suggested_category_id = null`, no price estimate).

No image analysis is performed in this service. The photo is stored by the backend as a separate request asset.

> **Timeout note:** the NestJS gateway default is 2500 ms (`AI_TIMEOUT_MS`). A real model call can exceed that. Set `AI_TIMEOUT_MS` to a realistic value for the chosen model or use a low-latency model; if the gateway aborts first, it applies its own fallback.

## Integration options

### Option A — Python sidecar (implemented)

`src/arreglao_ai/api.py` wraps `AIService` with FastAPI. The Python service validates input, calls the model, validates output, and returns the envelope. The backend stores the envelope and never sees raw model text. Keep the service on localhost or a private network; the prototype does not add inter-service authentication.

### Option B — Port the contracts to TypeScript

Keep the JSON Schemas as the source of truth and validate with Zod or Ajv in the NestJS service. The prompts are provider-agnostic Markdown, so they can be reused. This avoids a second runtime but duplicates the validation layer.

Either way, the envelope and the three schemas are the contract. The backend does not depend on the prompt file paths or the Python package.

## Security notes

- Treat every input string as untrusted data. The user message is JSON with an explicit “untrusted data” label; the system prompt contains the rules and the schema.
- The prototype has no tools, no external fetches, and no database access.
- Output validation is mandatory. A model response that fails the schema is an error, not a text to “clean up” and trust.
- Do not log full descriptions, review text, or model raw output in production. Log `request_id`, `feature`, `model`, versions, latency, and error code.
- The fallbacks are safe defaults, not truth. Label them as pending human review.
- The HTTP adapter is internal. Bind it to localhost or a private network; do not expose it publicly. The prototype does not implement inter-service authentication.
