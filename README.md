# FactLens SDK & CLI

[![npm version](https://img.shields.io/npm/v/factlens.svg)](https://www.npmjs.com/package/factlens)
[![CI](https://github.com/Shaxpartan/Factlens-NPM/actions/workflows/ci.yml/badge.svg)](https://github.com/Shaxpartan/Factlens-NPM/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-31f50a.svg)](LICENSE)

The official Node.js, TypeScript SDK, and command-line interface for the FactLens verification API.

FactLens exposes a focused runtime: **Verify**. Transcription, evidence retrieval, safety checks, and AI analysis remain internal verification stages rather than standalone provider commands.

**Current package:** `6.10.0`

**Runtime:** Node.js 18+

## Install

```bash
npm install factlens
```

The same package contains the CLI:

```bash
npx factlens --help
npx factlens verify "Earth orbits the Sun."
```

For a global command:

```bash
npm install -g factlens
factlens --help
```

## Credentials

Open `https://api.factlens.pro/dashboard`.

| Credential | Used for |
|---|---|
| Project API key | Verify and runtime usage |
| Developer token | Account, projects, keys, key customization, logs, request inspection |

The SDK reads these environment variables automatically:

```bash
FACTLENS_API_KEY=fl_live_YOUR_KEY
FACTLENS_DEVELOPER_TOKEN=fldev_live_YOUR_TOKEN
```

The CLI can store them in the operating-system user configuration directory:

```bash
factlens configure
factlens config show
factlens doctor
```

`config show` masks secrets. Environment variables override saved CLI credentials.

## Runtime metadata

Ordinary SDK calls remain source-compatible:

```ts
const result = await factlens.verify({ mode: "text", claim: "Earth orbits the Sun." });
```

Use the additive detailed path when you need transport/runtime diagnostics:

```ts
const { data, meta } = await factlens.verifyDetailed({ mode: "text", claim: "Earth orbits the Sun." });
console.log(meta.serverTiming.coreMs, meta.serverTiming.edgeMs, meta.gatewayNetworkMs);
```

## CLI

### Text verification

```bash
factlens verify "The Eiffel Tower is in Paris."
factlens verify --file claim.txt
```

For an already isolated factual statement, add `--single-claim` to skip extraction. For longer passages, FactLens can extract up to 100 distinct claims. Human output renders each completed claim and lists partial failures separately; in JSON, inspect `results`, `failed_claims` and `extraction_warning`. Split very long inputs into sections and check for omissions.

### Image/post verification

```bash
factlens verify --image screenshot.png
factlens verify --image screenshot.webp --claim "Optional focus or guidance"
```

Supported image files are PNG, JPEG/JPG, WebP, HEIC, and HEIF. The image claim is optional because FactLens can isolate the primary checkable claim from the image itself. Send actual image bytes, not a remote image URL; GIF, SVG, AVIF, BMP and TIFF are not supported. The API validates format, MIME, dimensions and size. Raw image bytes are not retained in the database or request audit.

### Audio/video and transcripts

```bash
factlens verify --audio interview.mp3
factlens verify --audio clip.m4a --speaker "Jane Doe" --language auto
factlens verify --audio-url https://example.com/interview.mp3
factlens verify --transcript "Transcript text"
factlens verify --transcript-file transcript.txt
```

The CLI streams local audio through FactLens's resumable upload path. Audio is limited to **3 hours** and is billed at one API credit per **10 minutes** or part thereof. Direct transcript input includes the first **100,000 transcript characters** in the normal one-credit charge and then adds one credit for each additional **30,000 transcript characters** or part thereof.

### Forward-only progress

Interactive terminals use a forward-only animated phase rail. It never runs backward:

```text
FactLens  TEXT    1.842s   [✓] Sent  ━━━  [◐] Verifying  ━━━  [ ] Result
```

Completed phases stay green, the active spinner/rail stays cyan, waiting/retry states use warning colors, and the final verdict uses the exact API-provided `verdictColor`. Audio upload uses a real byte-derived percentage because the resumable uploader knows the acknowledged offset; text and image verification deliberately do not invent percentages.

When stdout is not a TTY, FactLens avoids animation frames. `--json` remains clean for automation. `NO_COLOR` disables ANSI color.

Local jobs:

```bash
factlens list
factlens kill REQUEST_ID
factlens kill all
```

### Source preferences and advanced Verify controls

Trusted and blocked domains can be saved as defaults for each API key. A request that omits a list uses the saved list. Supplying a list **overrides the matching saved list for that request only**. An **explicit empty array** in the SDK, or the matching CLI `--no-*` flag, temporarily clears that saved list without rewriting dashboard configuration. Blocked domains win if a domain is present in both lists.

```bash
factlens verify "A claim" \
  --trusted-domains reuters.com,apnews.com \
  --blocked-domains example.com \
  --instructions "Prefer direct primary evidence." \
  --search-query "custom research query" \
  --results-per-search 10
```

Explicitly ignore saved lists for one request:

```bash
factlens verify "A claim" --no-trusted-domains --no-blocked-domains
```

Request-scoped verdict definitions, including colors, can be supplied from JSON:

```json
[
  {
    "id": "custom:11111111-1111-4111-8111-111111111111",
    "name": "CONFIRMED",
    "color": "#16a34a",
    "rule": "Choose when the supplied evidence directly establishes the claim."
  }
]
```

```bash
factlens verify "A claim" --verdicts-file verdicts.json
```

### Evidence retrieval and editorial review

Start with a single claim and its exact subject name:

```bash
factlens verify "The Moon is moving away from Earth" \
  --single-claim --results-per-search 20 --search-depth deep \
  --search-language en --output-token-limit 10000 --editorial --json
```

FactLens requires at least 10 distinct reviewed sources for a factual verdict. `reviewedSources` is the review list; `sources` contains the evidence actually cited. The requested search count is a maximum, not a promise of that many citations. Keep the original spelling and case of names; a different similarly named subject is not a match. An insufficient evidence verdict is not proof of falsity.

Paid or approved API access can use saved per-key search settings or request overrides:

| SDK / REST field | CLI option | Purpose |
|---|---|---|
| `single_claim` | `--single-claim` | Verify an isolated statement without extraction |
| `results_per_search` | `--results-per-search N` | 10–100 results per query (default 10) |
| `search_depth` | `--search-depth LEVEL` | lite, fast, deep |
| `search_country`, `search_language` | `--search-country CODE`, `--search-language CODE` | Two-letter geographic and language hints |
| `focus` | `--focus TYPE` | general, news, company, people, creators |
| `time_range` | `--time-range PERIOD` | hour, day, week, month, year |
| `safe_search` | `--safe-search LEVEL` | off, moderate, strict |
| `include_domains` | `--include-domains LIST` | Up to 50 specified domains |
| `full_content` | `--full-content` | Request expanded page content when available |
| `output_token_limit` | `--output-token-limit N` | 256–33,000 tokens, default 10,000; provider limits apply |
| `editorial` | `--editorial` | Review card, evidence excerpts, stance and uncertainty |
| `minimum_publishers` | SDK / REST only | 1–5 independent supporting publishers; editorial default 2 |
| `source_url` | `--source-url URL` | Exclude the original article from verification evidence |
| `revision_check` | `--revision-file FILE` | Compare supplied revisions at a specified time |

Company-focused searches are capped at 25 results. If focus conflicts with requested date or safety filters, general search may be used instead to retain those filters. Deeper review can take longer.

Editorial review includes matched quotations and surrounding excerpts when available, and explains uncertainty and what new evidence could change the result. Syndicated wire releases marked `distributed_release` do not count as independent publishers. Publisher grouping is an estimate; editors should inspect original documents. Eligible accounts may receive `sourceHistory`; changing excerpts alone does not establish a correction. Custom catalogs should retain an UNVERIFIED or DEVELOPING fallback.

### Timing

The old millisecond option remains backward compatible:

```bash
factlens verify "A claim" --timeout 90000
```

The CLI also accepts seconds:

```bash
factlens verify "A claim" --timeout-seconds 90
```

Do not pass both timeout forms together. Human output can choose its display unit:

```bash
factlens verify "A claim" --time-unit auto
factlens verify "A claim" --time-unit ms
factlens verify "A claim" --time-unit s
```

The SDK and CLI consume the API's `Server-Timing` contract. Default output shows **total client wall time** and **core verification time**. `--verbose` adds Auth/Config/Core/Post/Edge plus the approximate outside-network remainder; `--trace` adds safe HTTP/retry diagnostics. `response_time_ms` remains core verification time and is never relabeled as total server time.

### Output modes

```bash
factlens verify "A claim" --quiet
factlens verify "A claim" --verbose
factlens verify "A claim" --json
```

- `--quiet`: verdict IDs only.
- default: readable claim/verdict/evidence/source summary.
- `--verbose`: full source URLs and runtime breakdown.
- `--trace`: full safe transport/runtime diagnostics.
- `--json`: machine-readable API response with additive `timing` metadata for Verify.

If the API returns `verdictColor`, human output uses that exact `#RRGGBB` color. With ANSI disabled, the hex value remains visible.

### Management and API-key customization

Management commands require a developer token:

```bash
factlens account
factlens projects list
factlens projects create "Production"
factlens projects update PROJECT_ID "Production API"
factlens projects select PROJECT_ID
factlens projects delete PROJECT_ID --yes

factlens keys list
factlens keys create "Backend"
factlens keys revoke KEY_ID --yes

factlens usage --account
factlens logs --limit 50 --endpoint verify
factlens request REQUEST_ID
```

Manage API-key customization through the public developer-token management API:

```bash
factlens keys customization get KEY_ID --project PROJECT_ID

factlens keys customization preferences KEY_ID \
  --project PROJECT_ID \
  --trusted-domains reuters.com,apnews.com \
  --blocked-domains example.com

factlens keys customization prompt save KEY_ID \
  --project PROJECT_ID \
  --mode text \
  --stage claim_extraction \
  --instruction-file claim-prompt.txt \
  --input-budget 8000 \
  --prompt-mode guided

factlens keys customization prompt reset KEY_ID \
  --project PROJECT_ID \
  --mode text \
  --stage claim_extraction

factlens keys customization verdicts save KEY_ID \
  --project PROJECT_ID \
  --file verdict-config.json

factlens keys customization verdicts reset KEY_ID \
  --project PROJECT_ID \
  --yes
```

Customization modes are `text`, `audio`, and `image`. Saved prompt budgets are stage-specific: default **8,000**, minimum 2,000, maximum 20,000, in 100-token increments.

## SDK

```ts
import FactLens from "factlens";

const factlens = new FactLens();

const result = await factlens.verify({
  mode: "text",
  claim: "The Eiffel Tower is in Paris.",
});

console.log(result.verdictId);
console.log(result.verdictColor);
console.log(result.explanation);
console.log(result.sources);
```

Pass credentials explicitly if preferred:

```ts
const factlens = new FactLens({
  apiKey: process.env.FACTLENS_API_KEY,
  developerToken: process.env.FACTLENS_DEVELOPER_TOKEN,
});
```

### Verify inputs

Text:

```ts
const result = await factlens.verify({
  mode: "text",
  text: "A passage containing one or more factual claims.",
  trusted_domains: ["reuters.com"],
  blocked_domains: [],
  instructions: "Prefer primary sources.",
  search_query: "optional query override",
  results_per_search: 10,
});
```

Image/post:

```ts
const result = await factlens.verify({
  mode: "image_post",
  image_base64: imageBase64,
  content_type: "image/png",
});
```

Audio/video or an existing transcript:

```ts
const mediaResult = await factlens.verify({
  mode: "audio_video",
  audio_url: "https://example.com/interview.mp3",
  speaker: "Jane Doe",
  language: "auto",
});

const transcriptResult = await factlens.verify({
  mode: "audio_video",
  transcript: existingTranscript,
});
```

### Evidence review in TypeScript

```ts
const result = await factlens.verify({
  mode: "text",
  claim: "The Moon is moving away from Earth.",
  single_claim: true,
  search_depth: "deep",
  results_per_search: 20,
  editorial: true,
  minimum_publishers: 2,
  output_token_limit: 10000,
});

for (const item of result.results ?? [result]) {
  console.log(item.claim, item.verdictId, item.evidenceStrength);
  console.log(item.reviewedSources, item.sources);
}
console.log(result.failed_claims, result.extraction_warning, result.usage);
```

See the [live API reference](https://api.factlens.pro/docs) for the full response contract and eligible search/customization controls.

### Request-scoped verdict colors

```ts
const result = await factlens.verify({
  mode: "text",
  claim: "A claim",
  verdicts: [
    {
      id: "custom:11111111-1111-4111-8111-111111111111",
      name: "CONFIRMED",
      color: "#16a34a",
      rule: "Choose when the supplied evidence directly establishes the claim.",
    },
  ],
});

console.log(result.verdictId);
console.log(result.verdictColor);
```

For multi-claim responses, `result.results` contains independently verified results and each result can include its own `verdictColor`. `result.failed_claims` contains per-claim failures when other claims still succeed. The top-level verdict represents the first completed claim, not the entire passage. An `outcome: "no_claim"` response is not a verdict; inspect `message` and do not treat an empty result as true.

### Manage saved key customization

The SDK uses the developer token and the same per-key storage/contracts as the FactLens dashboard:

```ts
factlens.projects.select("PROJECT_ID");

const state = await factlens.keys.customization.get({
  keyId: "KEY_ID",
});

await factlens.keys.customization.updatePreferences({
  keyId: "KEY_ID",
  trustedDomains: ["reuters.com", "apnews.com"],
  blockedDomains: ["example.com"],
});

await factlens.keys.customization.savePrompt({
  keyId: "KEY_ID",
  mode: "text",
  stage: "claim_extraction",
  instruction: "Extract only explicit, complete claims.",
  inputBudgetTokens: 8000,
  promptMode: "guided",
  enabled: true,
});

await factlens.keys.customization.saveVerdicts({
  keyId: "KEY_ID",
  config: verdictConfigV3,
});
```

Reset methods delete only the selected key's saved customization:

```ts
await factlens.keys.customization.resetPrompt({
  keyId: "KEY_ID",
  mode: "text",
  stage: "claim_extraction",
});

await factlens.keys.customization.resetVerdicts({ keyId: "KEY_ID" });
```

### Request control and timing

```ts
await factlens.verify(
  { mode: "text", claim: "..." },
  {
    timeoutSeconds: 90,
    maxRetries: 2,
    onProgress(progress) {
      console.log(progress.state, progress.elapsedMs, progress.elapsedSeconds);
    },
  },
);
```

`timeout` remains milliseconds. `timeoutSeconds` is the seconds alternative. Supplying both is a configuration error. Progress timing uses a monotonic clock, so wall-clock adjustments cannot make elapsed time run backward.

Verify automatically receives an `X-Request-ID` when one is not supplied. Reconnection and `REQUEST_IN_PROGRESS` polling reuse it. To reconnect from a new process, supply the original UUID using `requestId` or `--request-id UUID`. A changed input or fresh check requires a new UUID. The server owns idempotency and billing.

## Bursts and long-running checks

Pass `{ queued: true, timeoutSeconds: 600 }` as the second argument to `client.verify` to request a queued check. The SDK also follows automatic HTTP 202 receipts on the same API origin using your original key. Stopping a local wait does not cancel the job. Save the request ID to resume with `GET /v1/jobs/{id}`. Finished jobs remain available for 24 hours. Account quotas and per-minute limits still apply.

For bulk work, call `client.jobs.submit(input)` to obtain a receipt. Pass up to 100 pending request IDs from one project key to `client.jobs.status(ids)`. Read the `jobs` array in input order and wait five seconds between polls. Fetch each finished result once with `client.jobs.get(requestId)`. Missing, inaccessible and expired requests share the same `not_found` state.

## Time-aware corrections

Exclude an article's own URL when checking that article:

```bash
factlens verify "The river rose by one metre" --source-url https://example.org/story
factlens verify "Revenue was 1.208 billion" --revision-file revisions.json
```

Example `revisions.json` (illustrative values):

```json
{
  "as_of": "2026-01-02T16:05:00+08:00",
  "figure": "1.208 billion",
  "unit": "CNY",
  "revisions": [
    {
      "id": "rev2",
      "received_at": "2026-01-02T16:04:55+08:00",
      "publish_from": "2026-01-02T16:05:00+08:00",
      "figure": "1208000000",
      "unit": "CNY",
      "url": "https://example.org/correction"
    }
  ]
}
```

Specify timezone offsets; only revisions received and cleared by the as-of time qualify. The comparison uses the supplied figures; it does not authenticate source documents. Pass the same JSON object as `revision_check` using the SDK and read `comparison` when `outcome` is `revision_comparison`.

## SDK management

```ts
const account = await factlens.account.get();
const projects = await factlens.projects.list();
const project = await factlens.projects.create({ name: "Production" });

factlens.projects.select(project.id);

const createdKey = await factlens.keys.create({ label: "Backend" });
console.log(createdKey.api_key); // shown once

const accountUsage = await factlens.usage.getAccount();
const logs = await factlens.logs.list({ limit: 50 });
const request = await factlens.logs.get("REQUEST_ID");
```

`projects.select()` changes only the default project for management calls. Runtime project identity remains bound to the project API key.

## Errors

```ts
import FactLens, { FactLensError } from "factlens";

try {
  await factlens.verify({ mode: "text", claim: "..." });
} catch (error) {
  if (error instanceof FactLensError) {
    console.error(error.code);
    console.error(error.status);
    console.error(error.requestId);
    console.error(error.retryable);
    console.error(error.stage);
    console.error(error.details);
    console.error(error.helpUrl);
  }
}
```

`409 REQUEST_IN_PROGRESS` remains recoverable within the configured timeout. Read-only GET requests retry transient failures within a bounded budget. Verify can reconnect after a transport interruption on the official FactLens gateway using the same request ID; it does not blindly re-submit failed billable POSTs or mutations. Validation, authentication, quota, billing and request-ID conflicts require appropriate caller action. A final verification-stage failure should be investigated before starting a fresh check.

See [Errors and retries](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/errors-and-retries.md).

## Browser safety

Secret API keys and developer tokens belong on the server. The SDK refuses secret credentials in browser-like environments by default. `dangerouslyAllowBrowser: true` is an explicit escape hatch and should not be used with production secrets.

## Usage and limits

Eligible free accounts receive 30 shared requests per UTC day. Paid API credits use the current rate: **$1 funds 30 API checks**.

| | Free | Paid |
|---|---:|---:|
| Projects | 3 | 100 |
| Active keys per project | 1 | 10 |
| Daily free requests | 30 shared | 0 |
| Throughput | 20/min shared | 60/min shared |
| Purchased balance | — | Shared across all projects |

Keys, logs, requests, and metrics remain project-attributed. Limits and credits are shared across an account, not multiplied by creating projects or keys. Runtime usage is available without performing a verification; inspect `usage.requests_charged` for actual metering, including media and no-claim/partial outcomes. Paid API credits are separate from FactLens Pro. Existing unused paid balances are migrated by the API backend; the SDK reads the resulting request-credit balance and does not perform local money conversion.

See [Usage and limits](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/usage-and-limits.md).

## Documentation

- [Getting started](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/getting-started.md)
- [Authentication](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/authentication.md)
- [Runtime API](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/runtime-api.md)
- [Projects and keys](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/projects-and-keys.md)
- [Usage and limits](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/usage-and-limits.md)
- [Errors and retries](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/errors-and-retries.md)
- [TypeScript](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/typescript.md)
- [Publishing](https://github.com/Shaxpartan/Factlens-NPM/blob/main/docs/publishing.md)
- Full HTTP documentation: `https://api.factlens.pro/docs`

## Security

See [SECURITY.md](https://github.com/Shaxpartan/Factlens-NPM/blob/main/SECURITY.md). Never put live API keys, developer tokens, or sensitive request payloads in public issues.

## License

MIT
