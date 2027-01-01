# Changelog

All notable changes to this package are documented here.

## 6.10.0

- Submit, track and retrieve verification jobs, including up to 100 states per status lookup.
- Follow queued verification receipts with authenticated status checks. Use the queued request option to opt in before an expected burst.

## 6.9.2

- Refresh the README and API guides for the existing 6.9.x verification contract, including evidence review, search settings, editorial output, exact names, revision comparisons, media limits, and safe request recovery.
- Synchronize package, lockfile, CLI and SDK metadata at 6.9.2.
- No verification behavior, endpoint, or billing changes.

## 6.9.1

- Keep the supplied name and case in the CLI. Remove alternate name suggestions from verification results.

## 6.9.0

- Support verification settings, conditional name readings, reviewed sources and longer running requests.

## 6.8.0

Added origin exclusion, timestamped revision comparisons, clear empty results and a terminal usage summary. JSON and quiet output remain scriptable.

## 6.7.0 - 2026-08-17

- Add `verifyDetailed()` and typed runtime response metadata parsed from `Server-Timing`, including Auth/Config/Core/Post/Edge, client total, outside-network estimate, retry count, and bounded `Retry-After`.
- Preserve ordinary `verify()` return shapes and v6.5 caller compatibility.
- Add AbortSignal composition and safe runtime metadata on SDK errors.
- Retry transient read-only GET failures once by default while keeping billable Verify POSTs and mutations no-auto-retry.
- Add CLI core-vs-total timing, `--verbose` runtime breakdown, `--trace`, and non-billable `factlens doctor`.
- Render request-detail result/verdict cards without legacy Input/Pipeline presentation.
- Preserve forward-only progress, exact API verdict colors, and `NO_COLOR` behavior.

## 6.5.0 - 2026-08-17

- Add full current Verify response typing, including `verdictColor`, multi-claim results, `failed_claims`, no-claim messages, and richer source/result structures.
- Add request-level verdict colors and render the API's exact `#RRGGBB` color with 24-bit ANSI in human CLI output.
- Add public developer-token SDK and CLI management for saved API-key Preferences, Prompts, and Verdicts through `client.keys.customization`.
- Add advanced CLI Verify controls for instructions, search query, result count, transcripts, audio URLs, language, request verdict JSON, and explicit empty source-preference overrides.
- Replace the bouncing progress cursor with a colored forward-only phase rail; completed phases never regress and text/image verification does not invent percentages.
- Add real byte-derived resumable audio upload percentage and preserve local job cleanup ordering under progress callbacks.
- Measure elapsed client time with a monotonic clock and distinguish total client time from API server `response_time_ms`.
- Add `timeoutSeconds` to the SDK and `--timeout-seconds` / `--time-unit auto|ms|s` to the CLI while preserving existing millisecond timeouts.
- Add `--quiet` and `--verbose` human output modes while keeping `--json` machine-readable.
- Align CLI image formats with the API: PNG, JPEG, WebP, HEIC, and HEIF.

## 6.1.0 - 2026-08-16

- Allow `factlens verify --image <path>` without `--claim`; optional `--claim` remains available as image focus or guidance.
- Document that SDK image verification also treats `claim` as optional.

## 6.0.0 - 2026-08-15

- Release the current FactLens CLI and SDK as version 6.0.0.

## 1.0.15 - 2026-08-15

- Add animated colorful CLI progress, local job concurrency with `factlens list`, and `factlens kill`.
- Add request scoped speaker attribution to CLI and SDK verification.
- Stream CLI audio uploads for long form verification and keep polling `REQUEST_IN_PROGRESS` until the original request completes.
- Document the 3 hour audio limit, one credit per 10 minutes of audio, and large transcript credit rules.
- Keep human CLI output complete for multi-claim results while JSON mode remains clean for automation.
- Support saved API key Source Preferences while request level SDK and CLI values override the matching saved defaults.

## 1.0.11 - 2026-08-15

- Add request scoped trusted and blocked domain source preferences to the SDK and CLI.
- Report FactLens CLI and SDK version 1.0.11 consistently in package metadata and request headers.
- Align SDK and CLI documentation with the FactLens API rate of 30 checks per $1 and 30 free checks per UTC day for eligible free accounts.
- Clarify that existing unused paid balances are migrated by the API backend and are not converted locally by the SDK.

## 1.0.7 - 2026-08-12

- Render every successful multi-claim result in human-readable CLI output while printing request metadata once.
- Keep one `X-Request-ID` across long verification reconnects and continue polling `REQUEST_IN_PROGRESS` without consuming the normal retry budget.
- Use a 180-second overall verification deadline for text, file, image, and audio verification unless explicitly overridden.
- Synchronize SDK request metadata with package version 1.0.7.

## 1.0.0

- Add the FactLens verification SDK and CLI with runtime usage and developer account/project/key management.
- Add stable request IDs, conservative retries, timeout and cancellation support, and structured errors.
- Add ESM, CommonJS, and TypeScript declaration builds with zero runtime dependencies.
