# Arreglao AI — US-9 prototype

Structured prompts and JSON contracts for the three AI features in Sprint 0:

1. Damage classification from text and photo observations.
2. Fair price range suggestion in COP.
3. Technician review summarization.

This is a **prototype**, not the production agent. It does not include RAG, memory, an always-on runtime, or tool execution. The goal is to lock the prompt behavior, the JSON contracts, and the fallback strategy before the backend integrates anything.

## Stack

- Python 3.12
- Pydantic v2 for input/output validation
- JSON Schema (Draft 2020-12) as the language-agnostic contract
- pytest for offline tests
- No provider SDK required: the LLM client is a small protocol; tests use a fake client

## Layout

```text
ai/
├── src/arreglao_ai/
│   ├── assets.py        # prompt/schema loading and rendering
│   ├── cli.py           # offline-capable CLI
│   ├── fallbacks.py     # safe defaults per feature
│   ├── llm.py           # LLM protocol + OpenAI-compatible client
│   ├── models.py        # Pydantic input/output/envelope models
│   ├── prompts/         # system prompts (English, Spanish output)
│   ├── schemas/         # JSON Schema contracts
│   └── service.py       # feature orchestration + error envelope
├── tests/               # offline tests and fixtures
└── docs/                # test cases and contract documentation
```

## Quickstart

From `ai/` on Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -e .
.\.venv\Scripts\python.exe -m pip install pytest jsonschema
.\.venv\Scripts\python.exe -m pytest
```

Run the CLI without an API key (canned output):

```powershell
.\.venv\Scripts\python.exe -m arreglao_ai.cli damage --input tests/fixtures/damage_input.json --fake --pretty
```

Run with a real OpenAI-compatible endpoint:

```powershell
$env:AI_BASE_URL = "https://api.openai.com/v1"
$env:AI_API_KEY = "..."
$env:AI_MODEL = "gpt-4.1-mini"
.\.venv\Scripts\python.exe -m arreglao_ai.cli review --input tests/fixtures/review_input.json --pretty
```

No secret is stored in the repository. `.env` files are ignored.

## Response contract

Every feature returns the same envelope:

```json
{
  "ok": true,
  "data": { "...": "feature output" },
  "meta": {
    "feature": "damage_classification",
    "model": "gpt-4.1-mini",
    "prompt_version": "1.0.0",
    "schema_version": "1.0.0",
    "latency_ms": 812,
    "request_id": "2f1c..."
  }
}
```

On failure:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_MODEL_OUTPUT",
    "message": "Model output did not match the expected JSON schema.",
    "retryable": true,
    "fallback": { "...": "schema-valid safe default with confidence 0" }
  },
  "meta": { "...": "same meta shape" }
}
```

The backend can branch on `ok`. It never needs to parse free-form model text. See `docs/JSON_CONTRACTS.md` for the full contract and `docs/TEST_CASES.md` for the documented test matrix.

## Prompt and schema versioning

- `PROMPT_VERSION` and `SCHEMA_VERSION` live in `src/arreglao_ai/assets.py`.
- Any behavior change bumps the prompt version; any field change bumps the schema version.
- The backend should store both versions with each AI result for auditability.

## Security notes for this prototype

- Input strings are treated as untrusted data and sent as a JSON user message, never concatenated into the system prompt.
- The model has no tools, no network access, and no database access in this module.
- Model output is parsed and validated before it reaches the caller.
- Invalid output returns a typed error with a safe fallback instead of raw model text.
- Do not log full user descriptions or review text in production; log IDs, feature, model, versions, latency, and error code.

## Out of scope

- RAG or vector search.
- Agent memory.
- Always-on event runtime.
- Tool calling or write actions.
- Prompt-injection benchmark beyond the documented adversarial cases.
- Production deployment and rate limiting.

Those belong to the agent phase after US-9 is accepted.
