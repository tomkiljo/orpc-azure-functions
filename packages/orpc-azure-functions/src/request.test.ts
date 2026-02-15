import { toStandardLazyRequest } from "./request";

describe("toStandardLazyRequest", () => {
  it("converts basic HttpRequest fields", () => {
    const httpRequest = {
      url: "https://example.com/api/test?foo=bar",
      method: "POST",
      headers: new Headers({ "content-type": "application/json" }),
    } as any;

    const result = toStandardLazyRequest(httpRequest);

    expect(result.url).toBeInstanceOf(URL);
    expect(result.url.href).toBe("https://example.com/api/test?foo=bar");
    expect(result.method).toBe("POST");
    expect(result.signal).toBeInstanceOf(AbortSignal);
  });

  it("uses provided signal", () => {
    const controller = new AbortController();
    const httpRequest = {
      url: "https://example.com/test",
      method: "GET",
      headers: new Headers(),
    } as any;

    const result = toStandardLazyRequest(httpRequest, controller.signal);

    expect(result.signal).toBe(controller.signal);
  });

  it("creates a default signal when none provided", () => {
    const httpRequest = {
      url: "https://example.com/test",
      method: "GET",
      headers: new Headers(),
    } as any;

    const result = toStandardLazyRequest(httpRequest);

    expect(result.signal).toBeInstanceOf(AbortSignal);
    expect(result.signal!.aborted).toBe(false);
  });

  it("body is a lazy function", () => {
    const httpRequest = {
      url: "https://example.com/test",
      method: "POST",
      headers: new Headers({ "content-type": "application/json" }),
      text: () => Promise.resolve('{"hello":"world"}'),
      json: () => Promise.resolve({ hello: "world" }),
    } as any;

    const result = toStandardLazyRequest(httpRequest);

    expect(typeof result.body).toBe("function");
  });

  it("headers are accessible and memoized", () => {
    const httpRequest = {
      url: "https://example.com/test",
      method: "GET",
      headers: new Headers({
        "x-custom": "value",
        "content-type": "text/plain",
      }),
    } as any;

    const result = toStandardLazyRequest(httpRequest);

    const headers1 = result.headers;
    const headers2 = result.headers;
    expect(headers1).toBe(headers2);
  });

  it("headers are settable", () => {
    const httpRequest = {
      url: "https://example.com/test",
      method: "GET",
      headers: new Headers({ "x-custom": "value" }),
    } as any;

    const result = toStandardLazyRequest(httpRequest);

    const customHeaders = { "x-new": "new-value" };
    result.headers = customHeaders;
    expect(result.headers).toBe(customHeaders);
  });
});
