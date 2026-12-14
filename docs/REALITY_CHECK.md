# আসল খরচ · Reality Check

[Open the passport example](https://janun-reality-check.dncorleone1211.chatgpt.site/experience?service=passport&area=savar) · [Screens](SCREENSHOTS.md) · [Implementation](../src/app/api/reality/route.ts)

Rahim is going to a passport office in Savar. His budget has four parts. Only the first, the application fee, directly corresponds to the official schedule. Travel, paperwork and assistance can increase the total. Compare like-for-like passport options before interpreting a difference.

## Report lifecycle

```mermaid
flowchart TD
  A["Choose service and area"] --> B["Enter visit details and consent"]
  B --> C{"Valid submission?"}
  C -->|No| D["Correct the form"]
  D --> B
  C -->|Yes| E["Pending review"]
  E --> F{"Reviewer decision"}
  F -->|Hide| G["Hidden from totals"]
  F -->|Approve| H["Visible non-demo pool"]
  H --> I{"At least five reports?"}
  I -->|Yes| J["Publish aggregate statistics"]
  I -->|No| K["Show insufficient data"]
  L["Fictional personas"] --> M["Labelled demo panel only"]
```

## What is stored

| Field | Rule |
|---|---|
| Service, area and office | Supported service key, Savar / Dhaka City / Other, and an allowed office type |
| Month and outcome | A non-future month, plus completed, in progress or incomplete |
| Amount and days | Integer total in taka and elapsed days. The optional fee, travel, paperwork and assistance amounts must sum to the total. |
| Documents | Allowed document keys and optional short description for Other |
| Story and consent | Optional narrative up to 240 characters. Consent is required. |

The server creates an ID and timestamp. Reports start as `pending`. Authorized reviewers can set `visible` or `hidden`. Public summaries exclude private text. Never submit a name, address, ID, phone number, payment reference or accusation against an individual. Character filters cannot detect every identifying detail. Withhold identifying submissions during review.

## How to interpret the numbers

[Aggregation](../src/lib/reality.ts) groups visible real reports by service and area. It uses creation timestamps from the last 90 days, then includes older records if the recent sample is below five and more history exists. Below five there are no medians. Otherwise the app computes medians and a middle range for spending and days, plus frequently requested documents. Unfinished visits can affect the results. A high total is a reason to check the breakdown, never proof of misconduct.

The [fictional dataset](../src/lib/personas.json) is separate. Its moderation examples and experience totals have no bearing on the public threshold. Check the demo label before printing a Janun Card. Its QR link returns to the guide. The card is a planning aid and carries no official approval.
