# Opportunity Insights

SaleTrack AI provides an on-demand coaching panel for each TrackRecord. It returns a short summary, win probability, priority, evidence-based risks, and concrete next actions. The result is advisory: users must verify it against the real customer and current business data.

## Provider modes

- `OPENAI`: enabled by setting `OPENAI_API_KEY` in `backend/.env`. The default `OPENAI_MODEL` is `gpt-5.6-terra`, selected as the current GPT-5.6 balance of quality and cost. Override the model through environment configuration rather than changing source code.
- `HEURISTIC`: deterministic local sales rules used when no key is configured or OpenAI is temporarily unavailable. The API and UI label this mode explicitly, so a demo never misrepresents rule-based output as model-generated AI.

The implementation follows the official OpenAI guidance to use the Responses API and explicitly set reasoning effort for GPT-5.6 workloads. Structured Outputs are produced through `responses.parse` and `zodTextFormat`, using the same Zod schema shared with the frontend:

- [GPT-5.6 model guidance](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-5.6)
- [Structured model outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

## Reliability and cost controls

1. Generation only starts after the user clicks **Tạo insight**.
2. The service fingerprints the opportunity, Agency/Sale context, newest activities, prompt version, provider, and model.
3. An unchanged fingerprint returns the one-to-one PostgreSQL cache.
4. Record changes or new activities invalidate the cache; **Tạo lại** forces refresh.
5. Requests are limited to 12 per authenticated user per 15 minutes.
6. OpenAI calls use one retry, a bounded timeout, low reasoning effort, low verbosity, and a 700-token output ceiling.
7. Provider failure returns the schema-compatible local fallback instead of breaking the sales workflow.

## Privacy and prompt safety

- The API performs ownership authorization before loading or sending opportunity data.
- Calls set `store: false` and send a stable SHA-256 user identifier rather than an email or database ID.
- The model receives no tools and therefore cannot mutate records or access other resources.
- The system prompt treats customer fields and notes as untrusted data, which reduces prompt-injection risk.
- The UI always displays the generation source, model when applicable, timestamp, and advisory disclaimer.

The OpenAI request includes customer/opportunity text, Agency/Sale context, and up to 12 recent activities. Deployments handling real customer data should document this processing, apply their retention/compliance policy, and obtain any consent required for their jurisdiction and contracts.
