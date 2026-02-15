import type { HttpRequest } from "@azure/functions";
import { once } from "@orpc/shared";
import type { StandardLazyRequest } from "@orpc/standard-server";
import { toStandardBody, toStandardHeaders } from "@orpc/standard-server-fetch";

export function toStandardLazyRequest(
  request: HttpRequest,
  signal?: AbortSignal,
): StandardLazyRequest {
  const requestSignal = signal ?? new AbortController().signal;

  return {
    url: new URL(request.url),
    signal: requestSignal,
    method: request.method,
    body: once(() =>
      toStandardBody(request as unknown as Request, {
        signal: requestSignal,
      }),
    ),
    get headers() {
      const headers = toStandardHeaders(request.headers);
      Object.defineProperty(this, "headers", {
        value: headers,
        writable: true,
      });
      return headers;
    },
    set headers(value) {
      Object.defineProperty(this, "headers", { value, writable: true });
    },
  };
}
