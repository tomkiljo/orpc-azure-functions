import {
  app,
  type HttpRequest,
  type HttpResponseInit,
  type InvocationContext,
} from "@azure/functions";
import { onError } from "@orpc/shared";
import { RPCHandler } from "@tomkiljo/orpc-azure-functions";
import { router } from "../router";

const handler = new RPCHandler(router, {
  adapterInterceptors: [
    onError((error, { invocationContext }) => {
      invocationContext.error("Error in handler:", error);
    }),
  ],
});

async function rpcHandler(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  const result = await handler.handle(request, context, {
    prefix: "/rpc",
  });

  if (!result.matched) {
    return { status: 404, body: "Not Found" };
  }

  return result.response;
}

app.http("rpc", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  route: "rpc/{*path}",
  handler: rpcHandler,
});
