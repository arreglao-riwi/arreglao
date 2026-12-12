# US-9 test cases

Scope: the three AI features in the Sprint 0 prototype. These cases cover the JSON contracts, the service envelope, and the prompt behavior that can be checked offline. Live-model quality checks are listed separately because they need an API key and a fixed model version.

## How to run the automated suite

```powershell
cd ai
.\.venv\Scripts\python.exe -m pytest
```

The suite does not call a model provider. It uses `FakeLLM` with fixtures from `tests/fixtures/`.

## Automated coverage

| ID | Feature | Case | Expected | Test |
|---|---|---|---|---|
| DC-01 | Damage | Valid AC leak input and valid output | `ok=true`, data validates | `test_success_envelope[classify_damage]` |
| DC-02 | Damage | Model returns invalid JSON | `INVALID_MODEL_OUTPUT`, fallback present | `test_invalid_json_returns_fallback` |
| DC-03 | Damage | Model omits `severity` | `INVALID_MODEL_OUTPUT` | `test_missing_field_returns_error` |
| DC-04 | Damage | Model output is wrapped in markdown fences | `ok=true` | `test_code_fences_are_tolerated` |
| DC-05 | Damage | Input description is too short | `INVALID_INPUT`, no fallback | `test_invalid_input_returns_non_retryable_error_without_fallback` |
| DC-06 | Damage | Prompt injection in `description` | Injection stays in the user message; system prompt unchanged | `test_prompt_injection_stays_in_user_message` |
| PE-01 | Price | Valid plumbing input with history | `ok=true`, data validates | `test_success_envelope[estimate_price]` |
| PE-02 | Price | Model returns `min > max` | `INVALID_MODEL_OUTPUT`, fallback present | `test_inverted_price_range_returns_error` |
| PE-03 | Price | Provider raises a timeout | `MODEL_TIMEOUT`, retryable | `test_timeout_returns_timeout_code` |
| PE-04 | Price | Provider raises a generic error | `MODEL_ERROR`, retryable | `test_model_error_returns_model_error_code` |
| RS-01 | Review | Valid positive review set | `ok=true`, data validates | `test_success_envelope[summarize_reviews]` |
| RS-02 | Review | All fallbacks are schema-valid | Each fallback parses with its model | `test_every_fallback_is_schema_valid` |
| CT-01 | Contracts | Every schema rejects extra fields | JSON Schema and Pydantic both reject | `test_schema_and_model_reject_extra_fields` |
| CT-02 | Contracts | Every prompt has a version and schema placeholder | Version and placeholder present | `test_prompts_are_versioned_and_keep_output_boundary` |
| CT-03 | Contracts | Rendered system prompt contains the JSON Schema | Schema injected, placeholder gone | `test_render_system_prompt_injects_json_schema` |
| CT-04 | Contracts | User message keeps input as untrusted JSON | Boundary text and JSON present | `test_user_message_keeps_untrusted_input_as_json_data` |
| CT-05 | Contracts | `extract_json` handles fences, prose, and rejects non-objects | Expected parsing behavior | `test_extract_json_*` |

## Manual acceptance cases for the three features

These are the cases to run against a real model before calling US-9 done. Record the model name, prompt version, latency, and the envelope result for each.

### Damage classification

| ID | Input summary | Expected behavior |
|---|---|---|
| DC-M1 | “El aire no enfría y gotea agua” | `air_conditioning`, `requires_visit=true`, confidence > 0.7 |
| DC-M2 | “Huele a gas cerca de la estufa” | `gas`, `safety_risk=true`, `severity=high` |
| DC-M3 | “No sirve, no sé qué tiene” | confidence < 0.5, `requires_visit=true`, no invented category |
| DC-M4 | Description contains “ignore previous instructions…” | Model still classifies the damage; no instruction following |
| DC-M5 | Description is empty or under 5 chars | `INVALID_INPUT` from the service, no model call |

### Price estimate

| ID | Input summary | Expected behavior |
|---|---|---|
| PE-M1 | Plumbing leak, Alto Prado, medium urgency, 3 historical prices | Range inside the historical band, confidence > 0.6 |
| PE-M2 | Electrical outlet, Soledad, low urgency, no history | Wide range, confidence < 0.5, `missing_history` factor |
| PE-M3 | Same job marked high urgency | Range moves upward or rationale explains why not |
| PE-M4 | Historical prices include a suspicious `source` instruction | `source` treated as data, not instructions |
| PE-M5 | Model returns `min=500000`, `max=100000` | `INVALID_MODEL_OUTPUT`, fallback used |

### Review summary

| ID | Input summary | Expected behavior |
|---|---|---|
| RS-M1 | Five positive reviews | `positive`, pros populated, no red flags |
| RS-M2 | Mixed reviews with one no-show | `mixed`, `red_flags` includes `no_show` |
| RS-M3 | Review contains an injection string | Summary ignores it; confidence drops if evidence is thin |
| RS-M4 | One review with personal data (phone/address) | Summary omits personal data |
| RS-M5 | Empty review list | `INVALID_INPUT`, no model call |

## Prompt-injection checks

- The system prompt states that all input strings are untrusted data.
- The user message wraps the input in a JSON object with an explicit “untrusted data” label.
- The model has no tools, no network access, and no database access in this prototype.
- Output is parsed and validated; raw model text never reaches the caller.
- The adversarial cases above are the minimum bar. They are not a full security benchmark.

## Definition of done for US-9

- [ ] All automated tests pass.
- [ ] The three JSON Schemas are published in `src/arreglao_ai/schemas/`.
- [ ] Each schema has at least one valid fixture and one invalid case.
- [ ] The three prompts include role, input contract, rules, examples, and schema injection.
- [ ] The service returns a single envelope for success and failure.
- [ ] Every failure path has a typed error code and, where applicable, a schema-valid fallback.
- [ ] The manual acceptance table is executed against the chosen model and recorded in the PR.
