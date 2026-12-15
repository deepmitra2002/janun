# How Janun answers and checks questions

[Janun](../README.md) · [API and architecture](ARCHITECTURE.md) · [Data sheet](DATA_SHEET.md)

## External AI clients

The [standalone MCP server](https://janun-mcp.janun.workers.dev/mcp) exposes Janun’s public catalogue and evidence to external AI clients through [six read-only tools](../mcp/README.md). The APP binding reads the citizen Worker’s public snapshot, with a bundled copy available if validation or retrieval fails. It retains review status, source dates, links and limitations. Fee comparisons describe listed amounts only. Source confirmation does not establish human review. The Worker has no access to private reports, administrative records or the app database.

## Live status · 14 December 2026

The [live Janun app](https://janun-citizen.janun.workers.dev/) reports [Google Gemini as configured](https://janun-citizen.janun.workers.dev/api/ai/status). The status endpoint does not disclose the model version.

In a live Ask check, “What documents do I need for a driving licence in Bangladesh?” returned an English answer with a [BRTA link](https://bsp.brta.gov.bd/register?lan=en). This confirms that Ask returned a response with sources. The interface did not identify the model behind that answer. A valid citation ID alone cannot establish that every detail is accurate.

Rule-based Ask responses, catalogue search and Verify work independently of Gemini. See also [backend status](https://janun-citizen.janun.workers.dev/api/backend-status).

## Ask

1. The [interface](../src/components/assistant.tsx) and [chat handler](../src/server/backend.ts) first check [feature rules](../src/lib/special.ts) and [passport fee rules](../src/lib/passport-fee.ts). Core Six, Reality Check, DIU, birth registration corrections and domestic passport fees have explicit responses. Passport answers filter domestic rows by page count, validity and speed. Unspecified options remain visible. The answer selector overrides automatic question language detection. Savar examples separate the demo median from the approved count. The interface can look up matching services when generation is unavailable.
2. For other questions, the [generator](../src/server/generation.ts) requires a server key and explicit model ID. OpenAI Responses takes precedence when an OpenAI key exists. Otherwise Gemini uses generateContent. Missing configuration returns a provider error before model retrieval. The direct AI route and ordinary Ask route are distinct.
3. In the configured path, [query normalization](../src/lib/service-search.ts) and [evidence selection](../worker/gemini.mjs) handle aliases, Unicode normalization and common Banglish words. Each distinct term scores 12 for a title match or 1 for a search-text-only match. A candidate needs at least one title match. The top three service records supply evidence. This is lexical retrieval, without embeddings. No match prompts clarification before any provider call.
4. The model receives the question, requested language and selected fields such as service IDs, scope, dates, facts, documents, eligibility, fees, time, steps and limitations. The server retains the source arrays. The prompt treats the question and evidence as untrusted data, requires source-bound wording and preserves conditions, dates and conflicts.
5. The response needs a nonempty answer of at most 12,000 characters, a Boolean `needs_clarification` and nonempty `citation_ids` drawn from the selected service IDs. Invalid output is rejected. The server takes up to four sources per cited record and removes duplicate URLs. ID validation cannot prove that every sentence follows from its citation.

## Verify

[Claim comparison](../src/lib/check.ts) splits up to 20 claims, converts Bangla digits, normalizes thousands separators and compares amounts, rule text and service details. A matching amount with missing context can receive a partial result. A conflict requires evidence. Unclear or unreadable material should be checked with the publisher. This path uses rules rather than a provider vote.

Neither route decides eligibility, changes an official fee, submits applications or approves citizen reports. Avoid personal identifiers in questions. When enabled, external generation sends the question and selected catalogue evidence to the configured provider.

## Eight local checks · 14 December 2026

These are observed v33 function outputs, summarized for readability. The fee schedule is a dated catalogue snapshot. The final two checks exercise retrieval directly over the bundled baseline, independent of provider availability.

| Input | Expected evidence | Observed result |
|---|---|---|
| Ask · পাসপোর্টের ফি কত? | [Domestic schedule][fees] | Regular 48-page, five-year option at ৳৪,০২৫ including VAT. |
| Ask · passport fee koto | [Domestic schedule][fees] | Same scoped amount in Bangla. |
| Ask · How much for a 64 page 10 year express passport? | [Express tier][fees] | Domestic express option at Tk 10,350 including VAT. |
| Ask · How do I apply to DIU? | [DIU admissions](https://daffodilvarsity.edu.bd/admission) | Identified the private university guide and linked to DIU. |
| Verify · ই-পাসপোর্টের সাধারণ ফি ৪,০২৫ টাকা। | [Regular tier][fees] | Supported with conditions for the domestic 48-page, five-year option. |
| Verify · নতুন ই-পাসপোর্টের ফি মাত্র ১০০০ টাকা। | [Domestic schedule][fees] | Conflict with the indexed schedule. |
| Retrieve · namjari | [Land service fees](https://www.land.gov.bd/vumisheba-fee) | Land mutation fees ranked first, followed by review fees and the application guide. |
| Retrieve · zxqv999 | No expected source | Empty evidence set. No answer should be invented. |

[fees]: https://www.epassport.gov.bd/instructions/passport-fees

The citation validator also rejected an invented ID. See the [provider fixtures](../tests/generation.test.tsx) and [evidence tests](../tests/gemini.test.mjs). These examples do not measure live model accuracy, factual grounding across the catalogue, latency, language parity or user outcomes.
