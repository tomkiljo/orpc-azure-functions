import { toHttpResponseInit } from "./response";

describe("toHttpResponseInit", () => {
  it("converts a simple response", () => {
    const response = {
      status: 200,
      headers: { "content-type": "application/json" },
      body: { json: { hello: "world" } },
    };

    const result = toHttpResponseInit(response);

    expect(result.status).toBe(200);
    expect(result.headers).toBeInstanceOf(Headers);
  });

  it("converts status code", () => {
    const result = toHttpResponseInit({
      status: 404,
      headers: {},
      body: undefined,
    });

    expect(result.status).toBe(404);
  });

  it("converts headers to fetch Headers", () => {
    const result = toHttpResponseInit({
      status: 200,
      headers: { "x-custom": "value", "x-other": "other" },
      body: undefined,
    });

    expect(result.headers).toBeInstanceOf(Headers);
    expect((result.headers as Headers).get("x-custom")).toBe("value");
    expect((result.headers as Headers).get("x-other")).toBe("other");
  });

  it("handles undefined body", () => {
    const result = toHttpResponseInit({
      status: 204,
      headers: {},
      body: undefined,
    });

    expect(result.status).toBe(204);
    expect(result.body).toBeUndefined();
  });
});
