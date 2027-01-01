import { FactLensConfigurationError } from "../errors.js";
import type { HttpTransport } from "../http.js";
import type { JobReceipt, JobStatus, RequestOptions, VerifyInput, VerifyResponse } from "../types/index.js";

function validateId(id: string) {
  if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new FactLensConfigurationError("Pass the request UUID returned by FactLens.");
  }
  return id;
}

export class JobsResource {
  constructor(private readonly transport: HttpTransport) {}

  /** Return the receipt immediately or a previously completed result on replay. */
  submit(input: VerifyInput, options?: RequestOptions) {
    return this.transport.request<JobReceipt | VerifyResponse>("/v1/jobs", {
      method: "POST", auth: "runtime", timeout: 60_000, body: input, automaticRequestId: true,
      ...(options === undefined ? {} : { options }),
    });
  }

  /** Get the result or the current receipt. Verification failures throw FactLensError. */
  get(requestId: string, options?: RequestOptions) {
    return this.transport.request<JobReceipt | VerifyResponse>("/v1/jobs/" + validateId(requestId), {
      method: "GET", auth: "runtime", timeout: 60_000,
      ...(options === undefined ? {} : { options }),
    });
  }

  /** Read up to 100 statuses without retrieving claims or results. */
  status(ids: readonly string[], options?: RequestOptions) {
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > 100) {
      throw new FactLensConfigurationError("Pass between 1 and 100 request IDs.");
    }
    return this.transport.request<{ jobs: JobStatus[] }>("/v1/jobs?ids=" + ids.map(validateId).join(","), {
      method: "GET", auth: "runtime", timeout: 60_000,
      ...(options === undefined ? {} : { options }),
    });
  }
}
