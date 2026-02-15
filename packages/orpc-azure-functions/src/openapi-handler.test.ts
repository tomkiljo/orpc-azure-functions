import { os } from "@orpc/server";
import { OpenAPIHandler } from "./openapi-handler";

describe("OpenAPIHandler", () => {
  const router = {
    ping: os.route({ method: "GET", path: "/ping" }).handler(() => "pong"),
    echo: os
      .route({ method: "POST", path: "/echo" })
      .handler(({ input }) => input),
  };

  it("creates an instance", () => {
    const handler = new OpenAPIHandler(router);
    expect(handler).toBeInstanceOf(OpenAPIHandler);
  });

  it("handles a matched GET request", async () => {
    const handler = new OpenAPIHandler(router);

    const request = {
      url: "https://example.com/ping",
      method: "GET",
      headers: new Headers(),
    } as any;

    const invocationContext = {} as any;

    const result = await handler.handle(request, invocationContext);

    expect(result.matched).toBe(true);
    expect(result.response).toBeDefined();
    expect(result.response?.status).toBe(200);
  });

  it("handles an unmatched request", async () => {
    const handler = new OpenAPIHandler(router);

    const request = {
      url: "https://example.com/unknown",
      method: "GET",
      headers: new Headers(),
    } as any;

    const invocationContext = {} as any;

    const result = await handler.handle(request, invocationContext);

    expect(result.matched).toBe(false);
    expect(result.response).toBeUndefined();
  });

  it("supports prefix option", async () => {
    const handler = new OpenAPIHandler(router);

    const request = {
      url: "https://example.com/api/ping",
      method: "GET",
      headers: new Headers(),
    } as any;

    const invocationContext = {} as any;

    const result = await handler.handle(request, invocationContext, {
      prefix: "/api",
    });

    expect(result.matched).toBe(true);
    expect(result.response?.status).toBe(200);
  });
});
