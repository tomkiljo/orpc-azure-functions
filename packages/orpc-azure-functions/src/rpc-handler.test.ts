import { os } from "@orpc/server";
import { RPCHandler } from "./rpc-handler";

describe("RPCHandler", () => {
  const router = {
    ping: os
      .route({ method: "GET" })
      .handler(({ input }) => ({ output: input })),
    pong: os.handler(({ input }) => ({ output: input })),
  };

  it("creates an instance", () => {
    const handler = new RPCHandler(router);
    expect(handler).toBeInstanceOf(RPCHandler);
  });

  it("handles a matched request", async () => {
    const handler = new RPCHandler(router);

    const request = {
      url: "https://example.com/ping?data=%7B%22json%22%3A%22value%22%7D",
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
    const handler = new RPCHandler(router);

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

  it("enables StrictGetMethodPlugin by default", async () => {
    const handler = new RPCHandler(router);

    // pong has no route method, so GET should be rejected by StrictGetMethodPlugin
    const request = {
      url: "https://example.com/pong?data=%7B%22json%22%3A%22value%22%7D",
      method: "GET",
      headers: new Headers(),
    } as any;

    const invocationContext = {} as any;

    const result = await handler.handle(request, invocationContext);

    expect(result.matched).toBe(true);
    expect(result.response?.status).toBe(405);
  });

  it("can disable StrictGetMethodPlugin", async () => {
    const handler = new RPCHandler(router, {
      strictGetMethodPluginEnabled: false,
    });

    const request = {
      url: "https://example.com/pong?data=%7B%22json%22%3A%22value%22%7D",
      method: "GET",
      headers: new Headers(),
    } as any;

    const invocationContext = {} as any;

    const result = await handler.handle(request, invocationContext);

    expect(result.matched).toBe(true);
    expect(result.response?.status).toBe(200);
  });

  it("supports prefix option", async () => {
    const handler = new RPCHandler(router);

    const request = {
      url: "https://example.com/api/v1/ping?data=%7B%22json%22%3A%22value%22%7D",
      method: "GET",
      headers: new Headers(),
    } as any;

    const invocationContext = {} as any;

    const result = await handler.handle(request, invocationContext, {
      prefix: "/api/v1",
    });

    expect(result.matched).toBe(true);
    expect(result.response?.status).toBe(200);
  });
});
