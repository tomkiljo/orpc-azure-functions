it("exports RPCHandler", async () => {
  expect(Object.keys(await import("./index"))).toContain("RPCHandler");
});

it("exports OpenAPIHandler", async () => {
  expect(Object.keys(await import("./index"))).toContain("OpenAPIHandler");
});

it("exports AzureFunctionsHandler", async () => {
  expect(Object.keys(await import("./index"))).toContain(
    "AzureFunctionsHandler",
  );
});

it("exports toStandardLazyRequest", async () => {
  expect(Object.keys(await import("./index"))).toContain(
    "toStandardLazyRequest",
  );
});

it("exports toHttpResponseInit", async () => {
  expect(Object.keys(await import("./index"))).toContain("toHttpResponseInit");
});
