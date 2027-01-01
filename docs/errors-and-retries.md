# Errors and retries

HTTP, API, configuration, timeout, and transport failures use structured FactLens errors.

```ts
import { FactLensError } from "factlens";

try {
  await factlens.verify({ mode: "text", claim: "Example" });
} catch (error) {
  if (error instanceof FactLensError) {
    console.error(error.status);
    console.error(error.code);
    console.error(error.requestId);
    console.error(error.retryable);
    console.error(error.stage);
    console.error(error.details);
    console.error(error.helpUrl);
  }
}
```

Credential errors include a help URL pointing to `https://api.factlens.pro/dashboard` when the developer needs to create or copy a valid project API key or developer token.

## Verification stages

When the Verify pipeline cannot complete, the backend returns a stable public error code plus a normalized stage:

| Code | Stage | Meaning |
|---|---|---|
| `VERIFICATION_TRANSCRIPTION_FAILED` | `transcription` | Supplied audio could not be transcribed for verification. |
| `VERIFICATION_SEARCH_FAILED` | `search` | FactLens could not retrieve evidence. |
| `VERIFICATION_ANALYSIS_FAILED` | `analysis` | Evidence analysis or structured verdict generation failed. |
| `VERIFICATION_MODERATION_FAILED` | `moderation` | A required safety check blocked the request or could not complete safely. |
| `VERIFICATION_FAILED` | `verification` | An uncategorized verification-stage failure occurred. |

The SDK preserves `stage`, `details`, the HTTP status, and the server request ID. It does not expose managed provider credentials.

## Retry behavior

Read-only GET requests retry eligible transient failures within a bounded budget. On the official FactLens gateway, Verify can reconnect after a transport interruption using its original request ID. `409 REQUEST_IN_PROGRESS` is polled within the timeout; failed billable POSTs and mutations are not blindly retried. Authentication, validation, quota, billing, ownership and request-ID conflict errors require caller action.

`Retry-After` is honored. Otherwise the SDK uses bounded exponential backoff with jitter. Retries within one operation reuse the same UUID request ID, preventing duplicate execution.

After a final server-side failure, inspect the stage and usage before making a fresh check with a new request ID. When reconnecting to the same unfinished request, retain its original ID; use a new ID for changed input.

```ts
await factlens.verify(input, {
  timeout: 90_000,
  maxRetries: 2,
  requestId: crypto.randomUUID(),
  signal: controller.signal,
});
```

## CLI errors

Human mode prints an actionable error with code, HTTP status, stage, request ID, and help URL where available.

For automation:

```bash
factlens verify "Example" --json
```

Structured CLI errors contain stable fields such as `code`, `message`, `status`, `requestId`, `retryable`, `stage`, `details`, and `helpUrl`.
