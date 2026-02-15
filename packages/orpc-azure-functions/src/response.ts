import type { HttpResponseBodyInit, HttpResponseInit } from "@azure/functions";
import type { StandardResponse } from "@orpc/standard-server";
import {
  toFetchBody,
  toFetchHeaders,
  type ToFetchBodyOptions,
} from "@orpc/standard-server-fetch";

export type ToHttpResponseInitOptions = ToFetchBodyOptions;

export function toHttpResponseInit(
  response: StandardResponse,
  options?: ToHttpResponseInitOptions,
): HttpResponseInit {
  const headers = toFetchHeaders(response.headers);
  const body = toFetchBody(response.body, headers, options) as
    | HttpResponseBodyInit
    | undefined;
  return { status: response.status, headers, body };
}
