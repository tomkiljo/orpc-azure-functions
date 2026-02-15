import { AzureFunctionsHandler } from "./handler";
import { toStandardLazyRequest } from "./request";
import { toHttpResponseInit } from "./response";

vi.mock("./request", async (origin) => ({
  ...(await origin()),
  toStandardLazyRequest: vi.fn(((await origin()) as any).toStandardLazyRequest),
}));

vi.mock("./response", async (origin) => ({
  ...(await origin()),
  toHttpResponseInit: vi.fn(((await origin()) as any).toHttpResponseInit),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AzureFunctionsHandler", () => {
  const handle = vi.fn();
  const standardHandler = { handle } as any;

  const request = {
    url: "https://example.com/api/v1/test",
    method: "POST",
    headers: new Headers({ "content-type": "application/json" }),
  } as any;

  const invocationContext = {} as any;

  it("returns matched: false when standard handler does not match", async () => {
    handle.mockResolvedValueOnce({ matched: false, response: undefined });

    const handler = new AzureFunctionsHandler(standardHandler);
    const result = await handler.handle(request, invocationContext);

    expect(result).toEqual({ matched: false, response: undefined });
    expect(handle).toHaveBeenCalledOnce();
    expect(vi.mocked(toStandardLazyRequest)).toHaveBeenCalledOnce();
  });

  it("returns matched: true with converted response when standard handler matches", async () => {
    const standardResponse = {
      status: 200,
      headers: { "content-type": "application/json" },
      body: { json: "value" },
    };
    handle.mockResolvedValueOnce({
      matched: true,
      response: standardResponse,
    });

    const handler = new AzureFunctionsHandler(standardHandler);
    const result = await handler.handle(request, invocationContext);

    expect(result.matched).toBe(true);
    expect(vi.mocked(toHttpResponseInit)).toHaveBeenCalledOnce();
    expect(vi.mocked(toHttpResponseInit)).toHaveBeenCalledWith(
      standardResponse,
      expect.anything(),
    );
  });

  it("passes context option through", async () => {
    handle.mockResolvedValueOnce({ matched: false, response: undefined });

    const handler = new AzureFunctionsHandler(standardHandler);
    await handler.handle(request, invocationContext, {
      context: { db: "postgres" },
    });

    expect(handle).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ context: { db: "postgres" } }),
    );
  });

  it("passes prefix option through", async () => {
    handle.mockResolvedValueOnce({ matched: false, response: undefined });

    const handler = new AzureFunctionsHandler(standardHandler);
    await handler.handle(request, invocationContext, {
      prefix: "/api/v1",
      context: {},
    });

    expect(handle).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ prefix: "/api/v1" }),
    );
  });

  it("runs adapter interceptors", async () => {
    handle.mockResolvedValue({ matched: false, response: undefined });

    const interceptor = vi.fn(({ next }) => next());

    const handler = new AzureFunctionsHandler(standardHandler, {
      adapterInterceptors: [interceptor],
    });

    await handler.handle(request, invocationContext);

    expect(interceptor).toHaveBeenCalledOnce();
    expect(handle).toHaveBeenCalledOnce();
  });

  it("initializes plugins", () => {
    const initRuntimeAdapter = vi.fn();
    const plugin = { initRuntimeAdapter };

    new AzureFunctionsHandler(standardHandler, {
      plugins: [plugin],
    });

    expect(initRuntimeAdapter).toHaveBeenCalledOnce();
  });
});
